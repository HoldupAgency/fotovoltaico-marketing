import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/lib/locales";
import {
  getSolarContent,
  findClient,
  findCaseStudy,
  worksOf,
  videosOf,
  caseStudyOf,
  type SolarCaseStudy,
} from "@/lib/solar/content";
import { getSolarPreview } from "@/lib/solar/preview";
import { getSolarDict, tr, fill, solarHref, type SolarDict, type SolarSection } from "@/lib/solar/i18n";
import { SITE_NAME, firstText } from "@/lib/metadata";
import {
  breadcrumbSchema,
  caseStudySchema,
  clientPageSchema,
  collectionPageSchema,
  homePageSchema,
  type ListEntry,
} from "@/lib/schemas";
import { latestDate } from "@/lib/solar/dates";
import StructuredData from "@/components/seo/StructuredData";
import {
  SContainer,
  Pill,
  SHeading,
  SectionHead,
  PrimaryButton,
  GhostButton,
  MonoLabel,
  Eyebrow,
  H2_CLASS,
} from "../ui";
import { WorkCard, ClientCell, CaseStudyFeature } from "../cards";
import PageHero from "../PageHero";
import Showreel from "../Showreel";
import LogoMarquee from "../LogoMarquee";
import StatsGrid from "../StatsGrid";
import VideoGrid from "../VideoGrid";
import Reveal from "../Reveal";
import { solarMetadata, type SolarPageProps } from "./routing";

/** Valida il locale dell'URL; se `expected` è indicato (cartella con slug tradotto) deve coincidere */
async function resolve(props: SolarPageProps, expected?: Locale) {
  const { locale, slug } = await props.params;
  if (!isValidLocale(locale) || (expected && locale !== expected)) notFound();
  return { locale, slug, d: getSolarDict(locale) };
}

async function resolveMeta(props: SolarPageProps, expected?: Locale) {
  const { locale, slug } = await props.params;
  if (!isValidLocale(locale) || (expected && locale !== expected)) return null;
  return { locale, slug, d: getSolarDict(locale) };
}

/** Briciole: Home › sezione (› dettaglio) */
function crumbs(locale: Locale, d: SolarDict, section: SolarSection, detail?: { name: string; slug: string }) {
  const label: Record<SolarSection, string> = {
    solarClients: d.nav.clients,
    solarWorks: d.nav.works,
    solarVideos: d.nav.videos,
    solarCases: d.nav.cases,
  };
  return breadcrumbSchema([
    { name: d.nav.home, url: solarHref(locale) },
    { name: label[section], url: solarHref(locale, section) },
    ...(detail ? [{ name: detail.name, url: solarHref(locale, section, detail.slug) }] : []),
  ]);
}

/** JSON-LD di una pagina elenco */
function ListSchema(props: {
  locale: Locale;
  d: SolarDict;
  section: SolarSection;
  meta: { metaTitle: string; metaDescription: string };
  items?: ListEntry[];
  dateModified?: string;
}) {
  const { locale, d, section, meta, items, dateModified } = props;
  return (
    <StructuredData
      data={[
        collectionPageSchema({
          url: solarHref(locale, section),
          name: meta.metaTitle,
          description: meta.metaDescription,
          locale,
          items,
          dateModified,
        }),
        crumbs(locale, d, section),
      ]}
    />
  );
}

/** Contenuti della pagina: anteprima admin (con i nascosti) se attiva, altrimenti quelli pubblici in cache */
async function loadContent() {
  return (await getSolarPreview()) ?? (await getSolarContent());
}

/* ======================================================================
   Home — /[locale]/(solar)
   ====================================================================== */

export async function homeMetadata(props: SolarPageProps): Promise<Metadata> {
  const r = await resolveMeta(props);
  if (!r) return {};
  return solarMetadata(r.locale, {
    title: r.d.home.metaTitle,
    description: r.d.home.metaDescription,
    absoluteTitle: true,
    ogTitle: SITE_NAME,
  });
}

export async function HomePage(props: SolarPageProps) {
  const { locale, d } = await resolve(props);
  const t = d.home;
  const content = await loadContent();
  const [featured, ...others] = content.works;
  const featuredCase = content.caseStudies[0];
  const stats = content.settings.stats.map((s) => ({ ...s, label: tr(s.label, locale) }));

  return (
    <>
      <StructuredData
        data={homePageSchema({
          url: solarHref(locale),
          name: t.metaTitle,
          description: t.metaDescription,
          locale,
          dateModified: latestDate([content.settings.updatedAt, ...content.works.map((w) => w.updatedAt)]),
        })}
      />
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden pt-[120px] md:pt-[150px]">
        <div className="s-grid-squares" aria-hidden />
        <div
          className="s-glow -right-[15%] -bottom-[25%] h-[640px] w-[640px] opacity-80"
          aria-hidden
        />
        <div className="s-glow -top-[30%] -left-[20%] h-[420px] w-[420px] opacity-25" aria-hidden />

        <SContainer className="relative grid items-center gap-12 pb-14 lg:grid-cols-12 lg:gap-8 lg:pb-20">
          <div className="lg:col-span-8">
            <div className="mb-8">
              <Pill>{t.pill}</Pill>
            </div>
            <SHeading
              as="h1"
              hero
              text={t.title}
              className="text-background xs:text-[48px] text-[44px] leading-[0.95] sm:text-[56px] md:text-[72px] xl:text-[88px] 2xl:text-[112px]"
            />
            <Reveal delay={0.5} className="mt-8 flex flex-col gap-8 md:mt-10">
              <p className="text-background/70 max-w-[520px] text-[17px] leading-relaxed md:text-[19px]">
                {t.subtitle}
              </p>
              <div className="flex flex-wrap gap-3">
                <PrimaryButton label={t.ctaWorks} href="#lavori" />
                <GhostButton label={t.ctaCases} href={solarHref(locale, "solarCases")} />
              </div>
            </Reveal>
          </div>

          <Reveal
            delay={0.3}
            className="mx-auto w-full max-w-[320px] lg:col-span-4 lg:max-w-[360px] lg:justify-self-end"
          >
            <Showreel
              file={content.settings.showreelFile}
              poster={content.settings.showreelPoster}
              url={content.settings.showreelUrl}
              t={d.showreel}
            />
          </Reveal>
        </SContainer>

        {/* Striscia meta: prima "griglia" visibile della pagina */}
        <SContainer className="relative pb-10">
          <dl className="border-s-line grid grid-cols-2 border-t md:grid-cols-4">
            {t.meta.map((m) => (
              <div
                key={m.k}
                className="border-s-line flex flex-col gap-1.5 py-5 pr-4 odd:border-r even:pl-4 md:border-r md:pl-6 md:first:pl-0"
              >
                <dt>
                  <MonoLabel className="text-s-muted">{m.k}</MonoLabel>
                </dt>
                <dd className="text-background text-[14px] md:text-[15px]">{m.v}</dd>
              </div>
            ))}
            <div className="hidden items-center justify-end gap-3 py-5 md:flex">
              <MonoLabel className="text-s-muted">{t.scroll}</MonoLabel>
              <span className="bg-accent h-px w-10" aria-hidden />
            </div>
          </dl>
        </SContainer>
      </section>

      <LogoMarquee clients={content.clients} locale={locale} label={t.brands} />

      {/* ---------- Numeri ---------- */}
      {stats.length > 0 && (
        <section className="py-24 md:py-36">
          <SContainer>
            <SectionHead
              eyebrow={t.statsEyebrow}
              title={t.statsTitle}
              aside={
                <Reveal>
                  <p className="text-background/70 max-w-[420px] text-[16px] leading-relaxed md:text-[18px]">
                    {t.statsLead}
                  </p>
                </Reveal>
              }
            />
            <Reveal>
              <StatsGrid stats={stats} />
            </Reveal>
          </SContainer>
        </section>
      )}

      {/* ---------- Lavori (bento) ---------- */}
      {featured && (
        <section id="lavori" className="scroll-mt-24 pb-24 md:pb-36">
          <SContainer>
            <SectionHead
              eyebrow={t.worksEyebrow}
              title={t.worksTitle}
              aside={<GhostButton label={t.worksCta} href={solarHref(locale, "solarWorks")} />}
            />
            <Reveal stagger className="grid gap-4 lg:grid-cols-12">
              {featured && (
                <div className="lg:col-span-7 lg:row-span-2">
                  <WorkCard work={featured} locale={locale} featured />
                </div>
              )}
              {others.slice(0, 2).map((w) => (
                <div key={w.id} className="lg:col-span-5">
                  <WorkCard work={w} locale={locale} />
                </div>
              ))}
            </Reveal>
          </SContainer>
        </section>
      )}

      {/* ---------- Video ---------- */}
      {content.videos.length > 0 && (
        <section id="video" className="border-s-line bg-s-surface/40 border-y py-24 md:py-36">
          <SContainer>
            <SectionHead
              eyebrow={t.videosEyebrow}
              title={t.videosTitle}
              aside={<GhostButton label={t.videosCta} href={solarHref(locale, "solarVideos")} />}
            />
            <VideoGrid videos={content.videos} locale={locale} t={d.videos} limit={8} />
          </SContainer>
        </section>
      )}

      {/* ---------- Case study ---------- */}
      {featuredCase && (
        <section className="py-24 md:py-36">
          <SContainer>
            <SectionHead
              eyebrow={t.casesEyebrow}
              title={t.casesTitle}
              aside={<GhostButton label={t.casesCta} href={solarHref(locale, "solarCases")} />}
            />
            <Reveal>
              <CaseStudyFeature cs={featuredCase} locale={locale} d={d} />
            </Reveal>
          </SContainer>
        </section>
      )}
    </>
  );
}

/* ======================================================================
   Clienti — /it/clienti · /en/clients
   ====================================================================== */

export async function clientsMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  if (!r) return {};
  return solarMetadata(r.locale, {
    section: "solarClients",
    title: r.d.clients.metaTitle,
    description: r.d.clients.metaDescription,
  });
}

export async function ClientsPage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, d } = await resolve(props, expected);
  const content = await loadContent();
  return (
    <>
      <ListSchema
        locale={locale}
        d={d}
        section="solarClients"
        meta={d.clients}
        items={content.clients.map((c) => ({ name: c.name, url: solarHref(locale, "solarClients", c.slug), image: c.logoUrl }))}
        dateModified={latestDate(content.clients.map((c) => c.updatedAt))}
      />
      <PageHero pill={d.clients.pill} title={d.clients.title} lead={d.clients.lead} />
      <section className="pb-24 md:pb-36">
        <SContainer>
          <Reveal
            stagger
            className="border-s-line bg-s-line grid gap-px overflow-hidden rounded-[20px] border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {content.clients.map((c, i) => (
              <ClientCell key={c.id} client={c} index={i} locale={locale} d={d} />
            ))}
          </Reveal>
        </SContainer>
      </section>
    </>
  );
}

/* ---------- Cliente — /it/clienti/[slug] · /en/clients/[slug] ---------- */

// Cache Components vuole almeno un risultato: senza clienti si prerenderizza un 404.
export async function clientStaticParams() {
  const { clients } = await getSolarContent();
  return clients.length ? clients.map((c) => ({ slug: c.slug })) : [{ slug: "nessun-cliente" }];
}

export async function clientMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  const client = r && r.slug ? findClient(await getSolarContent(), r.slug) : undefined;
  if (!r || !client) return {};
  return solarMetadata(r.locale, {
    section: "solarClients",
    slug: client.slug,
    title: fill(r.d.client.metaTitle, { name: client.name }),
    description: firstText(tr(client.description, r.locale), fill(r.d.client.metaDescription, { name: client.name })),
    ogTitle: client.name,
    ogEyebrow: firstText(tr(client.sector, r.locale), r.d.client.pill),
  });
}

export async function ClientPage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, slug, d } = await resolve(props, expected);
  const content = await loadContent();
  const client = slug ? findClient(content, slug) : undefined;
  if (!client) notFound();

  const t = d.client;
  const works = worksOf(content, client.slug);
  const videos = videosOf(content, client.slug);
  const cs = caseStudyOf(content, client.slug);
  const meta = [
    { k: t.sector, v: tr(client.sector, locale) || "—" },
    { k: t.works, v: String(works.length) },
    { k: t.videos, v: String(videos.length) },
  ];

  return (
    <>
      <StructuredData
        data={[
          clientPageSchema({
            url: solarHref(locale, "solarClients", client.slug),
            name: fill(t.metaTitle, { name: client.name }),
            description: firstText(tr(client.description, locale), fill(t.metaDescription, { name: client.name })),
            locale,
            dateModified: latestDate([client.updatedAt, ...works.map((w) => w.updatedAt), ...videos.map((v) => v.updatedAt)]),
            client: { name: client.name, website: client.website, logo: client.logoUrl, sector: tr(client.sector, locale) },
          }),
          crumbs(locale, d, "solarClients", { name: client.name, slug: client.slug }),
        ]}
      />
      <PageHero
        pill={t.pill}
        title={`{${client.name}}`}
        lead={tr(client.description, locale) || undefined}
        back={{ href: solarHref(locale, "solarClients"), label: t.back }}
      >
        <Reveal delay={0.5}>
          <dl className="border-s-line mt-12 grid grid-cols-3 border-t">
            {meta.map((m) => (
              <div
                key={m.k}
                className="border-s-line flex flex-col gap-1.5 border-r py-5 pr-4 pl-4 first:pl-0 last:border-r-0"
              >
                <dt>
                  <MonoLabel className="text-s-muted">{m.k}</MonoLabel>
                </dt>
                <dd className="text-background text-[14px] md:text-[16px]">{m.v}</dd>
              </div>
            ))}
          </dl>
          {client.website && (
            <a
              href={client.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent mt-6 inline-block text-[15px] hover:underline"
            >
              {t.website}
            </a>
          )}
        </Reveal>
      </PageHero>

      {works.length > 0 && (
        <Block>
          <SectionHead eyebrow={t.worksEyebrow} title={t.worksTitle} />
          <Reveal stagger className="grid gap-4 md:grid-cols-2">
            {works.map((w) => (
              <WorkCard key={w.id} work={w} locale={locale} />
            ))}
          </Reveal>
        </Block>
      )}

      {videos.length > 0 && (
        <Block>
          <SectionHead eyebrow={t.videosEyebrow} title={t.videosTitle} />
          <VideoGrid videos={videos} locale={locale} t={d.videos} showCategoryFilter={false} />
        </Block>
      )}

      {cs && (
        <Block>
          <Reveal>
            <CaseStudyFeature cs={cs} locale={locale} d={d} />
          </Reveal>
        </Block>
      )}

      {works.length === 0 && videos.length === 0 && (
        <Block>
          <p className="text-s-muted border-s-line rounded-[20px] border border-dashed p-10 text-center">
            {t.empty}
          </p>
        </Block>
      )}
    </>
  );
}

/* ======================================================================
   Lavori — /it/lavori · /en/work
   ====================================================================== */

export async function worksMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  if (!r) return {};
  return solarMetadata(r.locale, {
    section: "solarWorks",
    title: r.d.works.metaTitle,
    description: r.d.works.metaDescription,
  });
}

export async function WorksPage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, d } = await resolve(props, expected);
  const { works } = await loadContent();
  return (
    <>
      <ListSchema
        locale={locale}
        d={d}
        section="solarWorks"
        meta={d.works}
        dateModified={latestDate(works.map((w) => w.updatedAt))}
      />
      <PageHero pill={d.works.pill} title={d.works.title} lead={d.works.lead} />
      <section className="pb-24 md:pb-36">
        <SContainer>
          <Reveal stagger className="grid gap-4 md:grid-cols-2">
            {works.map((w) => (
              <WorkCard key={w.id} work={w} locale={locale} />
            ))}
          </Reveal>
        </SContainer>
      </section>
    </>
  );
}

/* ======================================================================
   Video — /it/video · /en/videos
   ====================================================================== */

export async function videosMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  if (!r) return {};
  return solarMetadata(r.locale, {
    section: "solarVideos",
    title: r.d.videos.metaTitle,
    description: r.d.videos.metaDescription,
  });
}

export async function VideosPage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, d } = await resolve(props, expected);
  const { videos } = await loadContent();
  return (
    <>
      <ListSchema
        locale={locale}
        d={d}
        section="solarVideos"
        meta={d.videos}
        dateModified={latestDate(videos.map((v) => v.updatedAt))}
      />
      <PageHero pill={d.videos.pill} title={d.videos.title} lead={d.videos.lead} />
      <section className="pb-24 md:pb-36">
        <SContainer>
          <VideoGrid videos={videos} locale={locale} t={d.videos} showClientFilter />
        </SContainer>
      </section>
    </>
  );
}

/* ======================================================================
   Case study — /it/case-study · /en/case-studies
   ====================================================================== */

export async function casesMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  if (!r) return {};
  return solarMetadata(r.locale, {
    section: "solarCases",
    title: r.d.cases.metaTitle,
    description: r.d.cases.metaDescription,
  });
}

export async function CasesPage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, d } = await resolve(props, expected);
  const { caseStudies } = await loadContent();
  return (
    <>
      <ListSchema
        locale={locale}
        d={d}
        section="solarCases"
        meta={d.cases}
        items={caseStudies.map((cs) => ({ name: cs.title, url: solarHref(locale, "solarCases", cs.slug) }))}
        dateModified={latestDate(caseStudies.map((cs) => cs.updatedAt))}
      />
      <PageHero pill={d.cases.pill} title={d.cases.title} lead={d.cases.lead} />
      <section className="pb-24 md:pb-36">
        <SContainer className="flex flex-col gap-6">
          {caseStudies.map((cs) => (
            <Reveal key={cs.id}>
              <CaseStudyFeature cs={cs} locale={locale} d={d} />
            </Reveal>
          ))}
        </SContainer>
      </section>
    </>
  );
}

/* ---------- Case study singolo: situazione iniziale → cosa abbiamo fatto → risultati ---------- */

export async function caseStaticParams() {
  const { caseStudies } = await getSolarContent();
  return caseStudies.length
    ? caseStudies.map((c) => ({ slug: c.slug }))
    : [{ slug: "nessun-case-study" }];
}

/** Sottotitolo del case study; se vuoto, la situazione iniziale; poi il testo generico. */
function caseDescription(cs: SolarCaseStudy, locale: Locale, d: SolarDict) {
  return firstText(tr(cs.subtitle, locale), tr(cs.situation, locale), fill(d.case.metaDescription, { name: cs.title }));
}

export async function caseMetadata(props: SolarPageProps, expected: Locale): Promise<Metadata> {
  const r = await resolveMeta(props, expected);
  const cs = r && r.slug ? findCaseStudy(await getSolarContent(), r.slug) : undefined;
  if (!r || !cs) return {};
  return solarMetadata(r.locale, {
    section: "solarCases",
    slug: cs.slug,
    title: fill(r.d.case.metaTitle, { name: cs.title }),
    description: caseDescription(cs, r.locale, r.d),
    ogTitle: cs.highlight.value ? `${cs.title} · ${cs.highlight.value} ${tr(cs.highlight.label, r.locale)}` : cs.title,
    ogEyebrow: r.d.cases.badge,
    ogType: "article",
    publishedTime: cs.createdAt,
    modifiedTime: cs.updatedAt,
  });
}

export async function CasePage({ expected, ...props }: SolarPageProps & { expected: Locale }) {
  const { locale, slug, d } = await resolve(props, expected);
  const cs = slug ? findCaseStudy(await loadContent(), slug) : undefined;
  if (!cs) notFound();

  const t = d.case;
  const { videos } = cs;

  return (
    <>
      <StructuredData
        data={[
          caseStudySchema({
            url: solarHref(locale, "solarCases", cs.slug),
            name: fill(t.metaTitle, { name: cs.title }),
            headline: fill(t.metaTitle, { name: cs.title }),
            description: caseDescription(cs, locale, d),
            locale,
            clientName: cs.client.name,
            image: videos.find((v) => v.coverUrl)?.coverUrl,
            datePublished: cs.createdAt,
            dateModified: cs.updatedAt,
            keywords: [tr(cs.sector, locale), cs.client.name, locale === "it" ? "marketing fotovoltaico" : "solar marketing"].filter(Boolean),
          }),
          crumbs(locale, d, "solarCases", { name: cs.title, slug: cs.slug }),
        ]}
      />
      <PageHero
        pill={[d.cases.badge, tr(cs.sector, locale)].filter(Boolean).join(" · ")}
        title={`{${cs.title}}`}
        lead={tr(cs.subtitle, locale)}
        back={{ href: solarHref(locale, "solarCases"), label: t.back }}
      >
        <Reveal
          delay={0.5}
          className="border-s-line mt-12 flex flex-wrap items-end justify-between gap-6 border-t pt-8"
        >
          <div>
            <p className="font-s-display text-background text-[80px] leading-[0.85] font-semibold tracking-[-0.05em] md:text-[120px] 2xl:text-[150px]">
              {cs.highlight.value}
            </p>
            <MonoLabel className="text-accent mt-3 block">
              {tr(cs.highlight.label, locale)}
            </MonoLabel>
          </div>
          <Link
            href={solarHref(locale, "solarClients", cs.client.slug)}
            className="text-background/70 hover:text-accent text-[15px] transition-colors"
          >
            {fill(t.allWorks, { name: cs.client.name })}
          </Link>
        </Reveal>
      </PageHero>

      <Block>
        <div className="border-s-line border-t">
          <Step n="01" label={t.step1}>
            <p className="text-background/80 max-w-[720px] text-[18px] leading-relaxed md:text-[22px]">
              {tr(cs.situation, locale)}
            </p>
          </Step>

          <Step n="02" label={t.step2}>
            <ol className="border-s-line bg-s-line grid gap-px overflow-hidden rounded-[18px] border sm:grid-cols-2">
              {cs.actions.map((a, i) => (
                <li
                  key={a.it}
                  className="bg-foreground flex min-h-[120px] flex-col justify-between gap-6 p-5 md:p-6"
                >
                  <span className="font-s-mono text-accent text-[12px]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-background text-[16px] leading-snug md:text-[18px]">
                    {tr(a, locale)}
                  </span>
                </li>
              ))}
            </ol>
          </Step>

          <Step n="03" label={t.step3}>
            <div className="border-s-line bg-s-line grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border">
              {cs.results.map((r) => (
                <div
                  key={r.label.it}
                  className="bg-foreground flex min-h-[160px] flex-col justify-between gap-6 p-5 md:p-6"
                >
                  <p className="font-s-display text-accent text-[44px] leading-none font-semibold tracking-[-0.04em] md:text-[64px]">
                    {r.value}
                  </p>
                  <MonoLabel className="text-s-muted">{tr(r.label, locale)}</MonoLabel>
                </div>
              ))}
            </div>
          </Step>
        </div>
      </Block>

      {cs.quote && (
        <Block>
          <Reveal className="border-s-line bg-s-surface relative overflow-hidden rounded-[24px] border p-8 md:p-14">
            <div
              className="s-glow -top-1/2 -right-1/4 h-[420px] w-[420px] opacity-50"
              aria-hidden
            />
            <span
              className="font-s-display text-accent relative block text-[80px] leading-[0.6]"
              aria-hidden
            >
              &ldquo;
            </span>
            <blockquote className="relative">
              <p className="font-s-display text-background max-w-[900px] text-[26px] leading-[1.15] font-medium tracking-[-0.02em] md:text-[40px]">
                {tr(cs.quote.text, locale)}
              </p>
              <footer className="mt-8">
                <MonoLabel className="text-s-muted">{cs.quote.author}</MonoLabel>
              </footer>
            </blockquote>
          </Reveal>
        </Block>
      )}

      {videos.length > 0 && (
        <Block>
          <Eyebrow className="mb-5">{t.videosEyebrow}</Eyebrow>
          <SHeading text={t.videosTitle} className={`${H2_CLASS} mb-10 md:mb-14`} />
          <VideoGrid videos={videos} locale={locale} t={d.videos} showCategoryFilter={false} />
        </Block>
      )}
    </>
  );
}

/* ---------- Helper di layout ---------- */

function Block({ children }: { children: ReactNode }) {
  return (
    <section className="pb-24 md:pb-32">
      <SContainer>{children}</SContainer>
    </section>
  );
}

function Step({ n, label, children }: { n: string; label: string; children: ReactNode }) {
  return (
    <Reveal className="border-s-line grid gap-6 border-b py-10 md:py-14 lg:grid-cols-12">
      <div className="flex items-baseline gap-4 lg:col-span-4 lg:flex-col lg:gap-3">
        <span className="font-s-display text-accent text-[40px] leading-none font-semibold tracking-[-0.04em] md:text-[56px]">
          {n}
        </span>
        <MonoLabel className="text-background">{label}</MonoLabel>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </Reveal>
  );
}
