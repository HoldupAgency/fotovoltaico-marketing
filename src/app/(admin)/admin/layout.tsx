import type { ReactNode } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLayout({ children }: { children: ReactNode }) {
  if (isSupabaseConfigured()) return children;
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="border-s-line bg-s-surface max-w-md rounded-[20px] border p-8">
        <h1 className="text-background text-[28px]">Database non configurato</h1>
        <p className="text-background/60 mt-3 text-[15px]">L’admin non è collegato al database. Contatta lo sviluppatore.</p>
      </div>
    </main>
  );
}
