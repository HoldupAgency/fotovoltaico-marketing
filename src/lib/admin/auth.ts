import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LOGIN_PATH } from "@/lib/admin/paths";
import { createSessionClient } from "@/lib/supabase/server";

export { CONFIRM_PATH, LOGIN_PATH } from "@/lib/admin/paths";

// Every admin page and Server Action starts here. The database policies enforce the same rule (public.is_admin()).
export async function requireAdmin() {
  // Session checks compare token expiry with the current time, so admin pages never prerender (not even runtime prefetch).
  await connection();
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect(LOGIN_PATH);
  if (claims.app_metadata?.role !== "admin") redirect(`${LOGIN_PATH}?denied=1`);
  return { supabase, email: typeof claims.email === "string" ? claims.email : "" };
}

export type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
