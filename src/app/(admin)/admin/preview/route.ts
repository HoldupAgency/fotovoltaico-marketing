import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { isPreviewPath } from "@/lib/solar/preview";

// Opened from the admin ("Anteprima ↗"): turns on the preview for this browser, then shows the public page.
export async function GET(request: NextRequest) {
  await requireAdmin();
  const path = request.nextUrl.searchParams.get("path") ?? "";
  // Only known pages: never redirect to an address taken from the query string.
  if (!isPreviewPath(path)) return new Response("Unknown page", { status: 400 });
  (await draftMode()).enable();
  redirect(path);
}
