import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { google } from "googleapis";
import { env } from "@/lib/env";

const bodySchema = z.object({
  concessionaria: z.string().min(1).max(150),
  nome: z.string().min(1).max(100),
  email: z.string().email(),
  telefono: z.string().min(1).max(30),
  ruolo: z.string().min(1),
  volume: z.string().min(1),
  bisogno: z.string().min(1),
  agenzia: z.string().min(1),
});

function getAuth() {
  const key = env.google.serviceAccountKey().replace(/\\n/g, "\n");
  return new google.auth.JWT({
    email: env.google.serviceAccountEmail(),
    key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bodySchema.parse(body);

    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });

    const timestamp = new Date().toLocaleString("it-IT", {
      timeZone: "Europe/Rome",
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: env.google.leadsSheetId(),
      range: "Foglio1!A:I",
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            timestamp,
            data.concessionaria,
            data.nome,
            data.email,
            data.telefono,
            data.ruolo,
            data.volume,
            data.bisogno,
            data.agenzia,
          ],
        ],
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dati non validi", details: err.flatten() },
        { status: 400 },
      );
    }
    console.error("Lead submit error:", err);
    return NextResponse.json(
      { error: "Errore durante il salvataggio" },
      { status: 500 },
    );
  }
}
