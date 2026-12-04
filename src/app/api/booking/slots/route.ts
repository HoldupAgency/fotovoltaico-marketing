import { NextRequest, NextResponse, connection } from "next/server";
import { z } from "zod";
import { getAvailableSlots } from "@/lib/google-calendar";
import { getCallType } from "@/lib/callTypes";

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.string().min(1),
});

export async function GET(req: NextRequest) {
  // Risposta sempre per richiesta: con Cache Components un GET senza dati runtime verrebbe prerenderizzato.
  await connection();
  try {
    const { searchParams } = req.nextUrl;
    const parsed = querySchema.safeParse({
      date: searchParams.get("date"),
      type: searchParams.get("type"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { date, type } = parsed.data;

    const callType = getCallType(type);
    if (!callType) {
      return NextResponse.json({ error: "Unknown call type" }, { status: 400 });
    }

    const day = new Date(date);
    const dayOfWeek = day.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return NextResponse.json({ slots: [] });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (day < today) {
      return NextResponse.json({ slots: [] });
    }

    const slots = await getAvailableSlots(date, callType.duration);

    return NextResponse.json({ slots });
  } catch (err) {
    console.error("Error fetching slots:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
