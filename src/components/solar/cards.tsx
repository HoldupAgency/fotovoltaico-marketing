import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/locales";
import type { SolarCaseStudy, SolarClient, SolarWork } from "@/lib/solar/types";
import { tr, solarHref, type SolarDict } from "@/lib/solar/i18n";
import { ClientMark, MonoLabel } from "./ui";

const ARROW = (
  <svg width="12" height="12" viewBox="0 0 13 13" fill="none" aria-hidden>
    <path d="M1 12 12 1M12 1H4M12 1v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function ArrowDot({ className = "" }: { className?: string }) {
  return (
    <span
      className={`border-background/20 text-background group-hover:bg-accent group-hover:text-foreground group-hover:border-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:rotate-45 ${className}`}
    >
      {ARROW}
    </span>
  );
}

/** Solo in anteprima admin: segna ciò che i visitatori non vedono */
export function HiddenTag({ hidden, className = "" }: { hidden?: boolean; className?: string }) {
  if (!hidden) return null;
  return (
    <span className={`font-s-mono bg-accent text-foreground rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase ${className}`}>Nascosto</span>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="border-background/15 text-background/70 rounded-full border px-3 py-1 text-[12px]">
          {t}
        </li>
      ))}
    </ul>
  );
}

const isPlaceholder = (s: string) => !s || /^\[.*\]$/.test(s.trim());

/* ---------------- Lavoro ---------------- */

export function WorkCard({ work, locale, featured = false }: { work: SolarWork; locale: Locale; featured?: boolean }) {
  const { client } = work;
  const title = tr(work.title, locale);
  const description = tr(work.description, locale);
  const result = tr(work.result, locale);

  return (
    <Link
      href={solarHref(locale, "solarClients", client.slug)}
      id={work.id}
      className="group border-s-line bg-s-surface hover:border-accent/40 flex h-full flex-col overflow-hidden rounded-[20px] border transition-colors duration-300"
    >
      <div className={`relative overflow-hidden ${featured ? "aspect-[4/3] lg:aspect-auto lg:min-h-[420px] lg:flex-1" : "aspect-[16/10]"}`}>
        {work.imageUrl ? (
          <Image
            src={work.imageUrl}
            alt={title}
            fill
            sizes={featured ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="s-media-placeholder absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]" />
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-5">
          {tr(client.sector, locale) && (
            <MonoLabel className="bg-foreground/60 text-background rounded-full px-3 py-1.5 backdrop-blur">{tr(client.sector, locale)}</MonoLabel>
          )}
          <HiddenTag hidden={work.hidden} />
        </div>
        {!work.imageUrl && (
          <ClientMark
            name={client.name}
            logo={client.logoUrl}
            className="text-background/90 absolute bottom-5 left-5 text-[32px] leading-none md:text-[44px]"
          />
        )}
      </div>

      <div className="flex flex-col gap-5 p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <MonoLabel className="text-accent">{client.name}</MonoLabel>
            <h3 className={`text-background mt-2 leading-[1.05] ${featured ? "text-[26px] md:text-[34px]" : "text-[22px] md:text-[26px]"}`}>{title}</h3>
          </div>
          <ArrowDot />
        </div>
        {!isPlaceholder(description) && <p className="text-background/65 text-[15px] leading-relaxed">{description}</p>}
        <div className="border-s-line flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Tags items={work.services.map((s) => tr(s, locale))} />
          {!isPlaceholder(result) && <span className="font-s-display text-accent text-[18px] font-semibold tracking-[-0.02em]">{result}</span>}
        </div>
      </div>
    </Link>
  );
}

/* ---------------- Cliente ---------------- */

export function ClientCell({ client, index, locale, d }: { client: SolarClient; index: number; locale: Locale; d: SolarDict }) {
  const description = tr(client.description, locale);

  return (
    <Link
      href={solarHref(locale, "solarClients", client.slug)}
      className="group bg-foreground hover:bg-s-surface relative flex min-h-[240px] flex-col justify-between gap-8 p-6 transition-colors duration-300 md:min-h-[300px] md:p-8"
    >
      <div className="flex items-start justify-between gap-2">
        <MonoLabel className="text-s-muted">{String(index + 1).padStart(2, "0")}</MonoLabel>
        <span className="flex items-center gap-2">
          <HiddenTag hidden={client.hidden} />
          <ArrowDot />
        </span>
      </div>
      <ClientMark
        name={client.name}
        logo={client.logoUrl}
        className="text-background group-hover:text-accent text-[34px] leading-none transition-colors duration-300 md:text-[42px]"
      />
      <div className="flex flex-col gap-2">
        {tr(client.sector, locale) && <MonoLabel className="text-accent">{tr(client.sector, locale)}</MonoLabel>}
        {description && <p className="text-background/60 text-[14px] leading-relaxed">{description}</p>}
        <MonoLabel className="text-s-muted mt-1">
          {client.worksCount} {client.worksCount === 1 ? d.clients.work : d.clients.worksPlural} · {client.videosCount} {d.clients.video}
        </MonoLabel>
      </div>
      <span className="bg-accent absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
    </Link>
  );
}

/* ---------------- Case study ---------------- */

export function CaseStudyFeature({ cs, locale, d }: { cs: SolarCaseStudy; locale: Locale; d: SolarDict }) {
  return (
    <Link
      href={solarHref(locale, "solarCases", cs.slug)}
      className="group border-s-line bg-s-surface hover:border-accent/40 relative grid overflow-hidden rounded-[24px] border transition-colors duration-300 lg:grid-cols-12"
    >
      <div className="s-glow -bottom-1/2 -left-1/4 h-[480px] w-[480px] opacity-60" aria-hidden />

      <div className="relative flex flex-col justify-between gap-10 p-6 md:p-10 lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3">
          <MonoLabel className="bg-accent text-foreground rounded-full px-3 py-1.5">{d.cases.badge}</MonoLabel>
          <MonoLabel className="text-s-muted">{[cs.client.name, tr(cs.sector, locale)].filter(Boolean).join(" · ")}</MonoLabel>
          <HiddenTag hidden={cs.hidden} />
        </div>
        {cs.highlight.value && (
          <div>
            <p className="font-s-display text-background text-[80px] leading-[0.85] font-semibold tracking-[-0.05em] sm:text-[110px] xl:text-[150px] 2xl:text-[180px]">
              {cs.highlight.value}
            </p>
            <MonoLabel className="text-accent mt-4 block">{tr(cs.highlight.label, locale)}</MonoLabel>
          </div>
        )}
        <p className="text-background/70 max-w-[520px] text-[16px] leading-relaxed md:text-[18px]">{tr(cs.subtitle, locale)}</p>
      </div>

      <div className="border-s-line relative flex flex-col border-t lg:col-span-5 lg:border-t-0 lg:border-l">
        <MonoLabel className="text-s-muted border-s-line border-b px-6 py-4 md:px-8">{d.cases.actions}</MonoLabel>
        <ol className="flex-1">
          {cs.actions.map((a, i) => (
            <li key={`${i}-${a.it}`} className="border-s-line flex gap-4 border-b px-6 py-5 md:px-8">
              <span className="font-s-mono text-accent text-[12px]">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-background/85 text-[15px] leading-snug md:text-[16px]">{tr(a, locale)}</span>
            </li>
          ))}
        </ol>
        <div className="flex items-center justify-between gap-4 px-6 py-5 md:px-8">
          <span className="text-background text-[15px] font-medium">{d.cases.read}</span>
          <ArrowDot />
        </div>
      </div>
    </Link>
  );
}
