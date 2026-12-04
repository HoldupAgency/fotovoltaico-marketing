import Link from "next/link";
import type { Locale } from "@/lib/locales";
import type { SolarClient } from "@/lib/solar/types";
import { solarHref } from "@/lib/solar/i18n";
import { ClientMark, MonoLabel } from "./ui";

/** Barra loghi clienti a scorrimento continuo (CSS, niente JS) */
export default function LogoMarquee({ clients, locale, label }: { clients: SolarClient[]; locale: Locale; label: string }) {
  if (clients.length === 0) return null;
  // Abbastanza copie da riempire la riga anche con pochi clienti; la seconda metà ripete la prima (aria-hidden).
  const copies = Math.max(1, Math.ceil(8 / clients.length));
  const half = Array.from({ length: copies }, () => clients).flat();
  const row = [...half, ...half];

  return (
    <section aria-label={label} className="s-marquee border-s-line relative border-y">
      <div className="grid md:grid-cols-[220px_1fr] 2xl:grid-cols-[280px_1fr]">
        <div className="border-s-line flex items-center px-6 py-5 md:border-r md:px-8">
          <MonoLabel className="text-s-muted">{label}</MonoLabel>
        </div>
        <div className="min-w-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="s-marquee-track py-7 md:py-9">
            {row.map((c, i) => {
              const duplicate = i >= clients.length;
              return (
                <li key={`${c.id}-${i}`} aria-hidden={duplicate} className="flex shrink-0 items-center">
                  <Link
                    href={solarHref(locale, "solarClients", c.slug)}
                    tabIndex={duplicate ? -1 : undefined}
                    className="text-background/55 hover:text-background px-8 transition-colors md:px-12"
                  >
                    <ClientMark name={c.name} logo={c.logoUrl} className="max-h-9 text-[26px] md:text-[32px]" />
                  </Link>
                  <span className="bg-accent h-1.5 w-1.5 rotate-45" aria-hidden />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
