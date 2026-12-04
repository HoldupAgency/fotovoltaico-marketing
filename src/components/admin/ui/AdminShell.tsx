import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/lib/admin/actions/actions";
import { buttonClass } from "@/components/admin/buttonClass";
import { SubmitButton } from "@/components/admin/buttons";
import Notice from "@/components/admin/Notice";
import { RESET_PASSWORD_PATH } from "@/lib/admin/paths";
import { type AdminNotice, type AdminSection, SECTION_PATH, SECTION_SITE } from "@/lib/admin/links";

const TABS: { section: AdminSection; label: string }[] = [
  { section: "home", label: "Home" },
  { section: "clienti", label: "Clienti" },
  { section: "lavori", label: "Lavori" },
  { section: "video", label: "Video" },
  { section: "case-study", label: "Case study" },
];

// Apre la pagina pubblica con anche gli elementi nascosti, marcati (lib/solar/preview.ts).
export function previewHref(site: string): string {
  return `/admin/preview?path=${encodeURIComponent(site)}`;
}

interface AdminShellProps {
  email: string;
  section: AdminSection;
  trashCount: number;
  notice: AdminNotice | null;
  // Livello di riempimento dello spazio file (lib/admin/usage.ts): sopra "ok" compare un avviso fisso.
  storage?: "ok" | "warn" | "full";
  children: ReactNode;
}

// Cornice di ogni pagina admin: stessa struttura dell'header di Holdup Solar (logo, sezioni al centro, azioni a destra).
export default function AdminShell({
  email,
  section,
  trashCount,
  notice,
  storage = "ok",
  children,
}: AdminShellProps) {
  const site = SECTION_SITE[section];

  return (
    <div className="relative min-h-svh">
      <div className="s-grid-squares opacity-60" aria-hidden />
      <header className="border-s-line bg-foreground/85 sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-[1300px] items-center justify-between gap-6 px-4 md:px-8">
          <Link
            href="/admin"
            className="flex shrink-0 items-center gap-3"
            aria-label="Admin Fotovoltaico Marketing"
          >
            {/* Simbolo da solo: la barra delle sezioni lascia poco spazio. */}
            <Image src="/img/brand/fvm-simbolo-colore-su-scuro.svg" alt="" width={160} height={178} className="h-[28px] w-auto" />
            <span className="bg-background/25 h-5 w-px" aria-hidden />
            <span className="font-s-mono text-accent text-[12px] tracking-[0.2em] uppercase">
              Admin
            </span>
          </Link>

          <nav
            aria-label="Sezioni"
            className="scrollbar-none -mx-2 flex min-w-0 items-center gap-1 overflow-x-auto px-2"
          >
            {TABS.map((tab) => {
              const active = tab.section === section;
              return (
                <Link
                  key={tab.section}
                  href={SECTION_PATH[tab.section]}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-[14px] whitespace-nowrap transition-colors ${
                    active
                      ? "bg-background text-foreground"
                      : "text-background/60 hover:text-background"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {site && (
              <span className="hidden items-center gap-1 lg:flex">
                <a
                  href={previewHref(site)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("ghost", "sm")}
                  title="La pagina del sito con anche gli elementi nascosti"
                >
                  Anteprima ↗
                </a>
                <a
                  href={site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("secondary", "sm")}
                >
                  Sito ↗
                </a>
              </span>
            )}
            <details className="group relative shrink-0">
              <summary className="border-background/15 hover:border-background/40 flex cursor-pointer list-none items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 [&::-webkit-details-marker]:hidden">
                <span className="bg-accent text-foreground flex size-7 items-center justify-center rounded-full text-[12px] font-semibold uppercase">
                  {email.slice(0, 1)}
                </span>
                <span className="font-s-mono text-background/60 text-[10px] tracking-[0.14em] uppercase">
                  Account
                </span>
              </summary>
              <div className="border-s-line bg-s-surface absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-2xl">
                <p className="text-background/50 truncate px-3 py-2 text-[12px]">{email}</p>
                <Link
                  href={SECTION_PATH.cestino}
                  className="hover:bg-s-surface-2 flex items-center justify-between rounded-xl px-3 py-2 text-[14px]"
                >
                  Cestino
                  {trashCount > 0 && (
                    <span className="bg-accent/15 text-accent rounded-full px-2 text-[12px]">
                      {trashCount}
                    </span>
                  )}
                </Link>
                <Link
                  href={RESET_PASSWORD_PATH}
                  className="hover:bg-s-surface-2 block rounded-xl px-3 py-2 text-[14px]"
                >
                  Cambia password
                </Link>
                <form action={signOut}>
                  <SubmitButton
                    variant="ghost"
                    className="hover:bg-s-surface-2 block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-[14px]"
                  >
                    Esci
                  </SubmitButton>
                </form>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-[1300px] px-4 pt-10 pb-24 md:px-8 md:pt-14">
        {storage !== "ok" && (
          <p
            role="alert"
            className="border-accent bg-accent/10 text-background mb-8 rounded-[20px] border px-5 py-4 text-[15px]"
          >
            <b className="text-accent">
              {storage === "full" ? "Spazio quasi esaurito." : "Lo spazio file sta finendo."}
            </b>{" "}
            {storage === "full"
              ? "I nuovi caricamenti sono bloccati finché non liberi spazio."
              : "Oltre il 70% del piano Supabase."}{" "}
            Elimina video o foto non più usati e svuota il cestino, oppure passa a un piano
            superiore. Dettagli in{" "}
            <Link href="/admin" className="text-accent underline">
              Home → Consumi
            </Link>
            .
          </p>
        )}
        {notice && <Notice notice={notice} site={site} />}
        {children}
      </main>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-10 grid gap-6 md:mb-12 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-8">
        <div className="font-s-mono text-s-muted mb-4 flex items-center gap-3 text-[11px] tracking-[0.16em] uppercase">
          <span className="s-bar" aria-hidden />
          {eyebrow}
        </div>
        <h1 className="text-background text-[40px] leading-[0.95] md:text-[56px]">{title}</h1>
        <div className="text-background/60 mt-4 max-w-[640px] text-[15px] leading-relaxed md:text-[16px]">
          {description}
        </div>
      </div>
      {action && <div className="lg:col-span-4 lg:justify-self-end">{action}</div>}
    </div>
  );
}
