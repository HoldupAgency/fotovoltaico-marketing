import Link from "next/link";
import type { ReactNode } from "react";
import { IconClose } from "./icons";

// Editor che si apre sopra la sezione (come il menu del sito): la griglia resta visibile dietro.
// Si chiude con la X, cliccando fuori o con il tasto indietro del browser (è un URL).
export default function Drawer({ title, eyebrow, closeHref, children }: { title: string; eyebrow: string; closeHref: string; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <Link href={closeHref} scroll={false} aria-label="Chiudi" className="absolute inset-0 bg-[#0a0908]/75 backdrop-blur-sm" />
      <div className="border-s-line bg-foreground absolute inset-y-0 right-0 flex w-full max-w-[760px] flex-col border-l shadow-[0_0_120px_-20px_rgba(255,91,31,0.35)]">
        <div className="border-s-line flex items-start justify-between gap-4 border-b px-5 py-5 md:px-8">
          <div className="min-w-0">
            <p className="font-s-mono text-accent text-[11px] tracking-[0.16em] uppercase">{eyebrow}</p>
            <h2 className="text-background mt-1 truncate text-[28px] leading-tight md:text-[34px]">{title}</h2>
          </div>
          <Link
            href={closeHref}
            scroll={false}
            aria-label="Chiudi"
            className="border-background/20 text-background hover:bg-background hover:text-foreground flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors"
          >
            <IconClose />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pt-6 md:px-8">{children}</div>
      </div>
    </div>
  );
}
