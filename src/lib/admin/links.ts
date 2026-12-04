// Ogni sezione dell'admin ha il suo indirizzo, come le pagine di Holdup Solar:
//   /admin             Home (showreel, numeri, cosa compare in home)
//   /admin/clienti     griglia loghi
//   /admin/lavori      griglia card 16:10
//   /admin/video       griglia card 9:16
//   /admin/case-study  card impilate
//   /admin/cestino
// L'editor si apre in un pannello laterale sopra la sezione: ?edit=<id> oppure ?edit=new.

export const SECTIONS = ["home", "clienti", "lavori", "video", "case-study", "cestino"] as const;
export type AdminSection = (typeof SECTIONS)[number];

export const SECTION_PATH: Record<AdminSection, string> = {
  home: "/admin",
  clienti: "/admin/clienti",
  lavori: "/admin/lavori",
  video: "/admin/video",
  "case-study": "/admin/case-study",
  cestino: "/admin/cestino",
};

// Pagina pubblica (IT) che ogni sezione modifica: messaggi "online su …", anteprima e "Vedi sul sito".
export const SECTION_SITE: Record<AdminSection, string | null> = {
  home: "/it",
  clienti: "/it/clienti",
  lavori: "/it/lavori",
  video: "/it/video",
  "case-study": "/it/case-study",
  cestino: null,
};

// Conferma mostrata una volta dopo il redirect di un'azione (components/admin/Notice.tsx).
export const NOTICES = ["saved", "saved-hidden", "added", "added-hidden", "trashed", "restored", "deleted", "password"] as const;
export type AdminNotice = (typeof NOTICES)[number];

export interface AdminTarget {
  // Id da modificare, oppure "new".
  edit?: string;
  // Cliente preselezionato in un nuovo lavoro o video.
  client?: string;
}

export function adminHref(section: AdminSection = "home", target: AdminTarget = {}, notice?: AdminNotice): string {
  const params = new URLSearchParams();
  if (target.edit) params.set("edit", target.edit);
  if (target.client) params.set("client", target.client);
  // "at" rende ogni conferma un URL nuovo, così l'editor riparte con lo stato del form pulito.
  if (notice) {
    params.set("notice", notice);
    params.set("at", String(Date.now()));
  }
  const query = params.toString();
  return query ? `${SECTION_PATH[section]}?${query}` : SECTION_PATH[section];
}

type Params = Record<string, string | string[] | undefined>;
const get = (params: Params, key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");

export function parseNotice(params: Params): AdminNotice | null {
  const value = get(params, "notice");
  return (NOTICES as readonly string[]).includes(value) ? (value as AdminNotice) : null;
}

export function parseTarget(params: Params): AdminTarget {
  const edit = get(params, "edit");
  const client = get(params, "client");
  return {
    ...((edit === "new" || /^[0-9a-f-]{36}$/i.test(edit)) && { edit }),
    ...(/^[0-9a-f-]{36}$/i.test(client) && { client }),
  };
}
