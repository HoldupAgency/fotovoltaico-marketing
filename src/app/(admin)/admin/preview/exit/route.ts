import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { isPreviewPath } from "@/lib/solar/preview";

// "Esci dall'anteprima": back to what visitors see, on the same page.
export async function POST(request: NextRequest) {
  (await draftMode()).disable();
  const path = String((await request.formData()).get("path") ?? "");
  redirect(isPreviewPath(path) ? path : "/it");
}
