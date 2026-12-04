import { createServerClient } from "@supabase/ssr";
import type { JwtPayload } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { LOGIN_PATH, PUBLIC_ADMIN_PATHS } from "@/lib/admin/paths";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

// Refreshes the Supabase session cookie and keeps signed-out visitors on the login page.
// The same role check runs again on the server in requireAdmin() and in the database policies.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured()) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  let claims: JwtPayload | undefined;
  try {
    claims = (await supabase.auth.getClaims()).data?.claims;
  } catch (error) {
    // Supabase unreachable: let the page render; requireAdmin() decides (and fails closed).
    console.error(error);
    return response;
  }

  const isAdmin = claims?.app_metadata?.role === "admin";
  const onLogin = request.nextUrl.pathname === LOGIN_PATH;
  // Forgot-password and the email link must work while signed out.
  if (!onLogin && PUBLIC_ADMIN_PATHS.includes(request.nextUrl.pathname)) return response;

  // Signed-in users without the admin role stay on the login page (with the "no access" notice);
  // sending them on to /admin would bounce straight back here forever.
  if (!isAdmin && !onLogin) return NextResponse.redirect(new URL(claims ? `${LOGIN_PATH}?denied=1` : LOGIN_PATH, request.url));
  if (isAdmin && onLogin) return NextResponse.redirect(new URL("/admin", request.url));
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
