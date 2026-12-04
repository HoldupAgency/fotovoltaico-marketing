import "server-only";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { SOLAR_TAG } from "@/lib/solar/content";

// Pagine pubbliche ricostruite subito dopo un salvataggio (le pagine di dettaglio si rigenerano alla prima visita).
export const SOLAR_PAGES = [
  "/it",
  "/en",
  "/it/clienti",
  "/en/clients",
  "/it/lavori",
  "/en/work",
  "/it/video",
  "/en/videos",
  "/it/case-study",
  "/en/case-studies",
  "/sitemap.xml",
];

// Da chiamare dopo che una modifica admin è arrivata nel database. updateTag scarta le pagine in cache così la
// visita successiva mostra la modifica; poi le pagine vengono ricostruite subito (dopo l'invio della risposta),
// mentre Supabase risponde di sicuro. Senza, un disservizio di Supabase nei secondi dopo un salvataggio lascerebbe
// ai visitatori una pagina di errore invece di quella aggiornata.
export async function publish() {
  updateTag(SOLAR_TAG);
  // In sviluppo le pagine si rigenerano alla visita: ricostruirle qui in parallelo fa scrivere al dev server
  // .next/dev/prerender-manifest.json da più richieste insieme e lo corrompe (tutte le pagine Solar in 500).
  if (process.env.NODE_ENV !== "production") return;
  // Le Server Actions girano solo quando Origin coincide con l'host: questo è l'indirizzo del sito stesso.
  const origin = (await headers()).get("origin");
  if (!origin) return;
  after(() => rebuild(origin));
}

// Una pagina alla volta: carico leggero per Supabase e per l'hosting, e nessuna scrittura concorrente.
export async function rebuild(origin: string) {
  for (const path of SOLAR_PAGES) {
    await fetch(new URL(path, origin), { cache: "no-store" }).catch((error) => console.error(`Could not rebuild ${path}`, error));
  }
}
