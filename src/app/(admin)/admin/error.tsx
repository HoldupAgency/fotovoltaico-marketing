"use client";

import Link from "next/link";
import { buttonClass } from "@/components/admin/buttonClass";

// Catches failures in admin pages and Server Actions (Supabase down, a thrown "Could not create…").
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div className="mx-auto my-20 max-w-md rounded-[20px] border border-accent/40 bg-s-surface p-8">
      <h1 className="text-background text-[28px] leading-tight">Qualcosa è andato storto</h1>
      <p className="mt-3 text-[15px] text-background/60">
        La modifica potrebbe non essere stata salvata. Controlla la connessione e riprova. Se continua a non funzionare, il database potrebbe essere momentaneamente irraggiungibile.
      </p>
      {digest && <p className="mt-2 text-[10px] text-background/40">Codice errore: {digest}</p>}
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => retry()} className={buttonClass("primary", "sm")}>
          Riprova
        </button>
        <Link href="/admin" className={buttonClass("secondary", "sm")}>
          Torna all’admin
        </Link>
      </div>
    </div>
  );
}
