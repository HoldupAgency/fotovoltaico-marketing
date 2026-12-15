import React from "react";
import { Resend } from "resend";
import { env } from "@/lib/env";
import BookingClientEmail from "@/components/emails/BookingClientEmail";
import BookingAdminEmail from "@/components/emails/BookingAdminEmail";

let resendClient: Resend | null = null;

/**
 * Lazy init: evita di leggere RESEND_API_KEY al momento del bundle/build
 * (dove l'env non è disponibile) e la richiede solo al primo invio reale.
 */
function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(env.resend.apiKey());
  }
  return resendClient;
}

const EMAIL_FROM = process.env.EMAIL_FROM ?? "Fotovoltaico Marketing <info@bookings.holdupagency.it>";

const ADMIN_EMAILS = ["holdup.webagency@gmail.com", "webblestudio.com@gmail.com"] as const;

interface BookingEmailParams {
  to: string;
  name: string;
  callType: string;
  date: string;
  startTime: string;
  endTime: string;
  meetLink: string;
}

export async function sendBookingConfirmation(params: BookingEmailParams) {
  const { to, name, callType, date, startTime, endTime, meetLink } = params;

  await getResend().emails.send({
    from: EMAIL_FROM,
    to,
    subject: `Conferma prenotazione — ${callType}`,
    react: React.createElement(BookingClientEmail, {
      name,
      email: to,
      callType,
      date,
      startTime,
      endTime,
      meetLink,
    }),
  });
}

export async function sendBookingNotification(params: BookingEmailParams & { phone: string; message?: string }) {
  const { name, to, phone, callType, date, startTime, endTime, meetLink, message } = params;

  // Send a separate email to each admin to ensure reliable delivery
  await Promise.all(
    ADMIN_EMAILS.map((adminEmail) =>
      getResend().emails.send({
        from: EMAIL_FROM,
        to: adminEmail,
        subject: `Nuova prenotazione — ${name} (${callType})`,
        react: React.createElement(BookingAdminEmail, {
          name,
          email: to,
          phone,
          callType,
          date,
          startTime,
          endTime,
          meetLink,
          message,
        }),
      })
    )
  );
}
