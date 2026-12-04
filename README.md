# fotovoltaico-marketing

Sito di **Fotovoltaico Marketing** (marketing per aziende del fotovoltaico, ex Holdup Solar), separato dal sito di Holdup Agency.

- Next.js 16 (App Router, Cache Components), Tailwind 4, IT/EN con slug tradotti: `/it`, `/it/clienti`, `/en/clients`, …
- Contenuti da Supabase (progetto `frbjmrvnkzbinppxhfwi`), gestiti da `/admin` — vedi [docs/ADMIN.md](docs/ADMIN.md).
- Prenotazione call (Google Calendar) e lead (Google Sheets + Resend) come sul sito dell'agenzia.
- I vecchi indirizzi `/it/solar/*` reindirizzano alla radice (`next.config.ts`).

## Sviluppo

```bash
npm install
cp .env.example .env.local   # oppure copia .env.local da holdup-agency
npm run dev
```

Migrazioni: `supabase/migrations/`, `supabase db push --linked`.

## SEO

- Metadata di ogni pagina: `generatePageMetadata` (`src/lib/metadata.ts`), con canonical, hreflang it/en/x-default, Open Graph e card `/og` generata al volo. I testi dinamici scritti in /admin passano da `metaText` (pulizia, troncamento a ~158 caratteri) con fallback ai testi del dizionario se vuoti.
- Titoli e description delle pagine fisse: `locales/solar/{it,en}.json` (`metaTitle`, `metaDescription`); il brand lo aggiunge il template `%s | Fotovoltaico Marketing`.
- JSON-LD: `src/lib/schemas.ts` (Organization e WebSite nel layout; CollectionPage, WebPage, Article e BreadcrumbList nelle pagine).
- Sitemap (`src/app/sitemap.ts`): pagine fisse + dettaglio clienti e case study da Supabase, con `lastmod` da `updated_at`. Si aggiorna con il tag `solar` a ogni salvataggio in /admin.
- Cambiare lo slug di un cliente o di un case study cambia l'URL: il vecchio va in 404 e Google lo perde.
