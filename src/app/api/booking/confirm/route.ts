import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  isSlotAvailable,
  createCalendarEvent,
} from "@/lib/google-calendar";
import { getCallType } from "@/lib/callTypes";
import { sendBookingConfirmation, sendBookingNotification } from "@/lib/email";

const bodySchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  // Numero di telefono: cifre, spazi, +, -, punti e parentesi; almeno 6 cifre.
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^\+?[\d\s().-]+$/)
    .refine((v) => v.replace(/\D/g, "").length >= 6),
  callType: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  message: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { name, email, phone, callType: callTypeId, date, startTime, endTime, message } = parsed.data;

    const callType = getCallType(callTypeId);
    if (!callType) {
      return NextResponse.json({ error: "Unknown call type" }, { status: 400 });
    }

    const available = await isSlotAvailable(date, startTime, endTime);
    if (!available) {
      return NextResponse.json(
        { error: "Slot no longer available" },
        { status: 409 },
      );
    }

    const event = await createCalendarEvent({
      summary: `${callType.label.it} — ${name}`,
      description: `Prenotazione da ${name} (${email}, tel. ${phone})${message ? `\n\nMessaggio: ${message}` : ""}`,
      date,
      startTime,
      endTime,
      attendeeEmail: email,
    });

    try {
      const emailParams = {
        to: email,
        name,
        callType: callType.label.it,
        date,
        startTime,
        endTime,
        meetLink: event.meetLink,
      };

      await Promise.all([
        sendBookingConfirmation(emailParams),
        sendBookingNotification({ ...emailParams, phone, message }),
      ]);
    } catch (emailErr) {
      console.error("Email delivery failed (booking still confirmed):", emailErr);
    }

    return NextResponse.json({
      success: true,
      meetLink: event.meetLink,
      eventId: event.eventId,
    });
  } catch (err) {
    console.error("Booking confirmation error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
