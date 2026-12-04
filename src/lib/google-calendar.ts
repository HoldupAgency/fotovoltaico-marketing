import { google, type calendar_v3 } from "googleapis";
import { env } from "@/lib/env";

const TIMEZONE = "Europe/Rome";

const WORK_WINDOWS = [
  { start: 10, end: 12 },
  { start: 15, end: 17 },
];

let _auth: InstanceType<typeof google.auth.OAuth2> | null = null;

function getAuth() {
  if (_auth) return _auth;
  _auth = new google.auth.OAuth2(
    env.google.clientId(),
    env.google.clientSecret(),
  );
  _auth.setCredentials({ refresh_token: env.google.refreshToken() });
  return _auth;
}

let _calendar: calendar_v3.Calendar | null = null;

function getCalendar() {
  if (_calendar) return _calendar;
  _calendar = google.calendar({ version: "v3", auth: getAuth() });
  return _calendar;
}

const calendarId = () => env.google.calendarId();

export interface TimeSlot {
  start: string;
  end: string;
}

interface BusyPeriod {
  start: string;
  end: string;
}

/**
 * Builds an ISO-8601 datetime string with the correct UTC offset for
 * Europe/Rome, accounting for CET (+01:00) vs CEST (+02:00) DST shifts.
 */
function toRomeISO(date: string, time: string): string {
  const dt = new Date(`${date}T${time}:00`);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "longOffset",
  });
  const parts = formatter.formatToParts(dt);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const offset = get("timeZoneName").replace("GMT", "") || "+00:00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}${offset}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export async function getBusyPeriods(
  dateStart: string,
  dateEnd: string,
): Promise<BusyPeriod[]> {
  const calendar = getCalendar();
  const res = await calendar.freebusy.query({
    requestBody: {
      timeMin: dateStart,
      timeMax: dateEnd,
      items: [{ id: calendarId() }],
    },
  });
  return (res.data.calendars?.[calendarId()]?.busy ?? []) as BusyPeriod[];
}

export async function getAvailableSlots(
  date: string,
  durationMinutes: number,
): Promise<TimeSlot[]> {
  const dayStart = toRomeISO(date, `${pad2(WORK_WINDOWS[0].start)}:00`);
  const dayEnd = toRomeISO(date, `${pad2(WORK_WINDOWS[WORK_WINDOWS.length - 1].end)}:00`);

  const busy = await getBusyPeriods(dayStart, dayEnd);

  const slots: TimeSlot[] = [];
  const stepMinutes = Math.min(durationMinutes, 30);

  for (const window of WORK_WINDOWS) {
    const windowStart = new Date(toRomeISO(date, `${pad2(window.start)}:00`));
    const windowEnd = new Date(toRomeISO(date, `${pad2(window.end)}:00`));
    let cursor = new Date(windowStart);

    while (cursor < windowEnd) {
      const slotEnd = new Date(cursor.getTime() + durationMinutes * 60 * 1000);
      if (slotEnd > windowEnd) break;

      const isConflict = busy.some((b) => {
        const busyStart = new Date(b.start);
        const busyEnd = new Date(b.end);
        return cursor < busyEnd && slotEnd > busyStart;
      });

      if (!isConflict) {
        slots.push({
          start: cursor.toTimeString().slice(0, 5),
          end: slotEnd.toTimeString().slice(0, 5),
        });
      }

      cursor = new Date(cursor.getTime() + stepMinutes * 60 * 1000);
    }
  }

  return slots;
}

export async function createCalendarEvent(params: {
  summary: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  attendeeEmail?: string;
}): Promise<{ eventId: string; meetLink: string }> {
  const calendar = getCalendar();

  const startDateTime = toRomeISO(params.date, params.startTime);
  const endDateTime = toRomeISO(params.date, params.endTime);

  const res = await calendar.events.insert({
    calendarId: calendarId(),
    conferenceDataVersion: 1,
    sendUpdates: params.attendeeEmail ? "all" : "none",
    requestBody: {
      summary: params.summary,
      description: params.description,
      start: { dateTime: startDateTime, timeZone: TIMEZONE },
      end: { dateTime: endDateTime, timeZone: TIMEZONE },
      ...(params.attendeeEmail && {
        attendees: [{ email: params.attendeeEmail }],
      }),
      conferenceData: {
        createRequest: {
          requestId: `booking-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 60 },
          { method: "popup", minutes: 15 },
        ],
      },
    },
  });

  return {
    eventId: res.data.id ?? "",
    meetLink: res.data.hangoutLink ?? "",
  };
}

/**
 * Deletes a Google Calendar event by its ID (used for rollback).
 */
export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const calendar = getCalendar();
  await calendar.events.delete({ calendarId: calendarId(), eventId });
}

export async function isSlotAvailable(
  date: string,
  startTime: string,
  endTime: string,
): Promise<boolean> {
  const start = toRomeISO(date, startTime);
  const end = toRomeISO(date, endTime);
  const busy = await getBusyPeriods(start, end);
  return busy.length === 0;
}
