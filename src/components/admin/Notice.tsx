"use client";

import Link from "next/link";
import { useEffect } from "react";
import { type AdminNotice, adminHref } from "@/lib/admin/links";

function message(notice: AdminNotice, site: string | null): string {
  switch (notice) {
    case "saved":
      return site ? `Salvato · online su ${site}` : "Salvato · online sul sito";
    case "saved-hidden":
      return "Salvato · nascosto dal sito";
    case "added":
      return site ? `Aggiunto · online su ${site}` : "Aggiunto · online sul sito";
    case "added-hidden":
      return "Aggiunto · nascosto dal sito";
    case "trashed":
      return "Spostato nel cestino. Puoi ripristinarlo per 30 giorni.";
    case "restored":
      return "Ripristinato. È tornato in fondo alla sua lista.";
    case "deleted":
      return "Eliminato definitivamente.";
    case "password":
      return "Password aggiornata. Usala dal prossimo accesso.";
  }
}

// Una conferma per ogni salvataggio, aggiunta ed eliminazione. La notifica sparisce dalla barra degli indirizzi,
// così ricaricare o condividere la pagina non la mostra di nuovo.
export default function Notice({ notice, site }: { notice: AdminNotice; site: string | null }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("notice");
    url.searchParams.delete("at");
    window.history.replaceState(window.history.state, "", url);
  }, []);

  return (
    <p
      role="status"
      className="border-accent/40 bg-s-surface text-background mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-full border py-3 pr-5 pl-4 text-[14px]"
    >
      <span className="s-pill-dot" aria-hidden />
      {message(notice, site)}
      {(notice === "saved-hidden" || notice === "added-hidden") && site && (
        <a href={`/admin/preview?path=${encodeURIComponent(site)}`} target="_blank" rel="noopener noreferrer" className="text-accent ml-auto underline-offset-4 hover:underline">
          Vedi in anteprima ↗
        </a>
      )}
      {notice === "trashed" && (
        <Link href={adminHref("cestino")} className="text-accent ml-auto underline-offset-4 hover:underline">
          Apri il cestino
        </Link>
      )}
    </p>
  );
}
