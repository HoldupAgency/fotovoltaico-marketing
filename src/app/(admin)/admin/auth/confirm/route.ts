import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { FORGOT_PASSWORD_PATH, RESET_PASSWORD_PATH } from "@/lib/admin/paths";
import { createSessionClient } from "@/lib/supabase/server";

// The password reset email lands here. Two link shapes are accepted:
// - ?code=… from Supabase's default email template (works only in the browser that asked for the reset);
// - ?token_hash=…&type=recovery from a custom template (works from any device).
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const supabase = await createSessionClient();

  const { error } = tokenHash && type
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    : code
      ? await supabase.auth.exchangeCodeForSession(code)
      : { error: new Error("Missing code") };

  if (error) {
    console.error(error);
    return NextResponse.redirect(new URL(`${FORGOT_PASSWORD_PATH}?expired=1`, request.url));
  }
  return NextResponse.redirect(new URL(RESET_PASSWORD_PATH, request.url));
}
