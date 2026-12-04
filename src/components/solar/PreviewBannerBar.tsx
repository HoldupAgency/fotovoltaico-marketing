"use client";

import { usePathname } from "next/navigation";

// Scritto in italiano, come l'admin. "Esci" torna a ciò che vedono i visitatori, sulla stessa pagina.
export default function PreviewBannerBar() {
  const pathname = usePathname();
  return (
    <div lang="it" role="status" className="border-accent bg-foreground/95 fixed inset-x-0 bottom-0 z-[70] border-t backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5">
        <p className="font-s-mono text-background/80 text-[11px] leading-snug tracking-wider uppercase">
          <span className="text-accent font-semibold">Anteprima admin</span> · gli elementi con l’etichetta “Nascosto” non sono visibili ai visitatori
        </p>
        <form action="/admin/preview/exit" method="post">
          <input type="hidden" name="path" value={pathname} />
          <button
            type="submit"
            className="border-background/30 text-background hover:border-background cursor-pointer border px-3 py-1.5 text-[10px] font-semibold tracking-wider uppercase transition-colors"
          >
            Esci dall’anteprima
          </button>
        </form>
      </div>
    </div>
  );
}
