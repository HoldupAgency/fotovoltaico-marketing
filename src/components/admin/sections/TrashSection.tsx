import TrashPanel from "@/components/admin/panels/TrashPanel";
import type { AdminSupabase } from "@/lib/admin/auth";

export default async function TrashSection({ supabase }: { supabase: AdminSupabase }) {
  return <TrashPanel supabase={supabase} />;
}
