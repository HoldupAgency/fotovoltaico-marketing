# Audit: luca-agnelli (codice + backend Supabase) → base per Holdup Solar `/admin`

**Data:** 20 novembre 2026
**Oggetto:** codice di `~/Desktop/luca-agnelli` (commit `d3a5cf8`) e database di produzione Supabase `kkwjwghccnnilyvqjjli` ("Luca Agnelli's Website", eu-central-1, Postgres 17.11).
**Scopo:** capire se la struttura logica (dati, cache, aggiornamenti, admin) si può riusare per rendere gestibile da `/admin` la sezione Holdup Solar.
**Metodo:** lettura completa di data layer, Server Actions, proxy, componenti admin e 21 migrazioni. Sul DB live solo query in lettura (`supabase db query --linked`, `supabase db lint --linked`, `supabase migration list --linked`). Nessuna modifica fatta.

---

## 1. Verdetto

**Sì, la struttura si può copiare.** È un'architettura matura, con difese a più livelli e una gestione della cache tra le migliori viste su progetti di questa taglia. Il backend live corrisponde al codice, senza deriva.

| Area | Valutazione | Nota |
|---|---|---|
| Cache e aggiornamenti | ★★★★★ | `use cache` + tag + `updateTag` + ricostruzione della pagina dopo ogni salvataggio + webhook da DB. Se Supabase è giù il sito resta online. |
| Sicurezza dati (RLS, permessi) | ★★★★★ | RLS su 8/8 tabelle, permessi minimi, controllo admin in 3 punti. |
| Esperienza admin | ★★★★★ | Riordino con trascinamento, cestino 30 gg, anteprima bozze, avviso modifiche non salvate, errori in italiano. |
| Gestione immagini | ★★★★☆ | Compressione nel browser, HEIC, pulizia orfani. Bucket chiamato `merch` anche per altre cartelle (solo un nome). |
| Operatività (backup, deriva) | ★★★★☆ | Backup settimanale con utente di sola lettura. Manca 2FA sugli admin. |
| Debito tecnico | basso | Pagine `home-test*` di prova ancora presenti, codice Spotify specifico. Non si copiano. |

---

## 2. Stato del backend live

### 2.1 Allineamento

- `supabase migration list --linked`: **21/21 migrazioni locali = remote**. Nessuna deriva tra repo e produzione.
- `supabase db lint --linked`: **"No schema errors found"** (schemi `public`, `extensions`).

### 2.2 Tabelle

| Tabella | RLS | Righe | Cestinate | Nascoste |
|---|---|---|---|---|
| `merch_stores` | ✅ | 3 | 1 | 0 |
| `merch_products` | ✅ | 12 | 0 | 0 |
| `highlight_sections` | ✅ | 3 | 0 | 0 |
| `highlight_items` | ✅ | 41 | 7 | 2 |
| `site_settings` | ✅ | 1 (riga unica, `CHECK (id)`) | — | — |
| `release_overrides` | ✅ | ~61 | — | — |
| `spotify_releases` | ✅ | ~61 | — | — |
| `spotify_sync_state` | ✅ | 1 | — | — |

Nessuna tabella con `FORCE ROW LEVEL SECURITY`. Non serve: il proprietario `postgres` non è usato dall'app.

### 2.3 Policy RLS

Lo schema è lo stesso su ogni tabella di contenuto:

- **`Admins manage …`**: `ALL` per `authenticated`, `USING is_admin() WITH CHECK is_admin()`.
- **`Published … are public`**: `SELECT` per `anon, authenticated`. Mostra la riga se l'utente è admin, oppure se è pubblicata, non cestinata e **anche il genitore** è pubblicato e non cestinato (prodotto→store, item→sezione).
- **`Backup reads all`**: `SELECT USING (true)` solo per `backup_reader`.
- `site_settings`: lettura pubblica, solo `UPDATE` per gli admin (niente insert o delete).
- `spotify_sync_state`: solo lettura admin; le scritture passano da funzioni `SECURITY DEFINER` protette da secret.

`public.is_admin()` legge `auth.jwt() -> 'app_metadata' ->> 'role'`. `app_metadata` non è modificabile dall'utente, quindi è un controllo solido. ✅

### 2.4 Permessi effettivi

| Ruolo | Tabelle di contenuto | `site_settings` | `spotify_*` |
|---|---|---|---|
| `anon` | solo `SELECT` | `SELECT` | `SELECT` (releases), nessuno (sync_state) |
| `authenticated` | `SELECT, INSERT, UPDATE, DELETE` (filtrati da RLS) | `SELECT, UPDATE` | solo `SELECT` |

`TRUNCATE`, `REFERENCES`, `TRIGGER` e `MAINTAIN` sono revocati (migrazione `least_privilege_grants`). Le nuove tabelle create da `postgres` partono senza permessi per `anon` e `authenticated`. ✅

### 2.5 Funzioni

| Funzione | `SECURITY DEFINER` | `search_path` | Chi può eseguirla |
|---|---|---|---|
| `is_admin()` | no | `""` | tutti (necessario per le policy) |
| `reorder_rows(target, ids)` | no (rispetta RLS) | `""` | solo `authenticated`, e al suo interno blocca chi non è admin |
| `notify_site_revalidate()` | sì | `""` | nessuno (solo trigger) |
| `check_site_secret(secret)` | sì | `""` | nessuno |
| `sync_spotify_releases`, `record_spotify_sync_failure`, `spotify_sync_status` | sì | `""` | `anon` e `authenticated`, ma protette dal secret in Vault |
| `set_updated_at()` | no | `""` | tutti (funzione trigger, non invocabile via API) |

Tutte hanno `search_path` vuoto, quindi non sono esposte ad attacchi tramite `search_path`. ✅

### 2.6 Trigger, webhook e Vault

- Un trigger `*_updated_at` (`BEFORE UPDATE`, per riga) su ogni tabella modificabile.
- Un trigger `*_revalidate` (`AFTER INSERT/UPDATE/DELETE`, **per statement**) su 7 tabelle. Chiama `pg_net.http_post` verso `/api/revalidate`.
- In Vault ci sono `site_revalidate_url` e `site_revalidate_secret` (creati il 2 novembre).
- `net._http_response`: le ultime chiamate sono **tutte 200**, nessun fallimento. Il webhook funziona.

### 2.7 Storage

- Bucket `merch`: pubblico, limite 1 MB, solo `image/jpeg`, `image/png`, `image/webp`. Nessun SVG, quindi nessun rischio di script nascosti nei file. ✅
- 46 oggetti (`banners/` 1, `highlights/` 22, `products/` 23), circa 9 MB.
- **0 file non usati**: tutti gli oggetti sono collegati a una riga. La pulizia automatica funziona.
- Le policy su `storage.objects` (lettura, inserimento, modifica, cancellazione) valgono solo per gli admin; i visitatori leggono via URL pubblico.

### 2.8 Auth

- 2 utenti, entrambi admin, entrambi con email confermata ed entrambi attivi negli ultimi 30 giorni.
- **0 fattori 2FA registrati** (`auth.mfa_factors`).

### 2.9 Prestazioni

- Le query pubbliche via PostgREST stanno tra 0,9 e 1,5 ms in media.
- La pulizia del cestino (DELETE su 4 tabelle) parte a ogni caricamento di `/admin` e costa circa 7 ms, dopo l'invio della risposta. Si nota nelle statistiche (~410 chiamate) ma non pesa.
- Indici: ci sono quelli per le liste ordinate (`(parent_id, position)`) e indici parziali sulle righe cestinate. Nessuna chiave esterna senza indice. ✅

---

## 3. Architettura del codice

### 3.1 Flusso dei dati

```
Visitatore ──► pagina pubblica (Server Component)
                 └─► getXContent()  "use cache" + cacheTag(TAG) + cacheLife("content")
                       └─► createPublicClient()  (anon, senza cookie) ──► Supabase (RLS: solo pubblicati)

Admin ──► /admin (Server Component, requireAdmin)
            └─► Server Action  (requireAdmin → validazione → write con client di sessione → RLS is_admin)
                  └─► publish(TAG): updateTag(TAG) + after(fetch delle pagine) → cache già calda

Modifica fuori dall'admin (Table Editor, SQL)
  └─► trigger per statement → pg_net → POST /api/revalidate (secret confrontato a tempo costante)
        └─► revalidateTag(tag, { expire: 0 }) + after(fetch delle pagine)
```

### 3.2 Cache (`next.config.ts`)

- `cacheComponents: true`, con profilo `content`: `stale 300s`, `revalidate 3600s`, `expire 1 anno`.
- **Scelta chiave:** se Supabase fallisce, `getXContent()` **lancia un errore** invece di ricadere sui dati locali. Effetto: Next continua a servire l'ultima pagina buona; al build il deploy si ferma invece di pubblicare contenuti vecchi. I dati locali si usano solo in sviluppo senza credenziali.
- L'aggiornamento orario è solo una rete di sicurezza; il percorso normale è `updateTag` dopo il salvataggio.

### 3.3 Sicurezza applicativa

| Livello | Dove | Cosa fa |
|---|---|---|
| 1 | `src/proxy.ts` (matcher `/admin/:path*`) | Rinnova il cookie di sessione e rimanda chi non è admin a `/admin/login`. Se Supabase non risponde lascia passare, e decide il livello 2. |
| 2 | `requireAdmin()` | In ogni pagina e Server Action: `connection()` (mai prerender), controllo dei claim e del ruolo, redirect se non è admin. |
| 3 | RLS `is_admin()` | Il DB rifiuta comunque chi non è admin. |

Altro:
- Header di sicurezza: `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- `images.remotePatterns` limitati al bucket del progetto: l'ottimizzatore immagini non può fare da proxy.
- Le immagini si accettano solo come percorso nel bucket (regex `isMerchImagePath`), mai come URL libero.
- Il reset password risponde sempre allo stesso modo (non rivela quali email esistono). Il redirect dell'anteprima accetta solo pagine note, quindi niente open redirect.
- I secret delle route machine-to-machine sono confrontati con `timingSafeEqual`.

### 3.4 Admin

- **Una sola route `/admin`**: l'editor aperto è scelto dai parametri URL (`?view=section&id=…`). Dopo ogni salvataggio un redirect con `notice` e `at` fa ripartire l'editor da zero, senza stato vecchio.
- **Server Actions** (`actions.ts`, `highlights-actions.ts`, `reorder-actions.ts`, `trash-actions.ts`, …):
  - Tutte iniziano con `requireAdmin()`. Gli errori Postgres sono tradotti in frasi italiane (`friendlyError`).
  - Se un update non tocca nessuna riga restituiscono l'errore `GONE` ("eliminato in un'altra scheda").
  - Le nuove sezioni nascono nascoste, così una sezione vuota non arriva mai sul sito.
- **Riordino:**
  - Trascinamento con `@dnd-kit` (mouse, touch, tastiera, testi per screen reader) e aggiornamento immediato a schermo, con ripristino se il salvataggio fallisce.
  - Lato server controlla che l'elenco inviato coincida con quello attuale, poi `reorder_rows` salva tutto in una sola istruzione.
- **Cestino:** "elimina" imposta `deleted_at`. Si recupera per 30 giorni (un elemento si ripristina solo se il genitore è attivo), poi la pulizia lo cancella e le foto seguono con la pulizia degli orfani.
- **Anteprima:** `/admin/preview?path=` attiva Draft Mode e la pagina pubblica mostra anche gli elementi nascosti, etichettati "Nascosto". Per i visitatori resta la versione in cache.
- **Modifiche non salvate:** `useUnsavedChanges` intercetta i link interni, gli altri form e `beforeunload`.

### 3.5 Immagini

- `compressImage()` nel browser:
  - HEIC (decoder WASM caricato solo se serve), rotazione EXIF, rimozione GPS.
  - Lato massimo 2000 px, poi scala di qualità WebP/JPEG fino a stare sotto 1 MB; fallback PNG su Safari per le immagini trasparenti.
- Upload **diretto dal browser** a Storage (aggira il limite di dimensione delle Server Actions). Il form invia solo il percorso.
- `sweepOrphanImages()` dopo i salvataggi: cancella i file non collegati più vecchi di 24 h. Se una lettura fallisce non cancella nulla ("never guess").

### 3.6 Operatività

- Backup GitHub Actions ogni lunedì: `pg_dump` dei dati con `backup_reader` più le foto, conservato 90 giorni. La procedura di ripristino è in `docs/BACKUP.md`.
- `todolist.md` tiene traccia del go-live (email reset, SMTP, controlli manuali).

---

## 4. Rilievi

| # | Gravità | Rilievo | Impatto | Raccomandazione (per luca-agnelli e da applicare subito a Holdup) |
|---|---|---|---|---|
| R1 | Media | **Nessun admin ha la 2FA** (0 fattori). | Con la sola password rubata si modifica il sito. | Attivare la 2FA TOTP in Supabase Auth e richiedere `aal2` in `requireAdmin()` e in `is_admin()`. |
| R2 | Bassa | `check_site_secret` confronta con `<>`, non a tempo costante. Le RPC Spotify sono eseguibili da `anon`. | Attacco a tempi solo teorico via rete; i tentativi a forza bruta dipendono dalla lunghezza del secret. | Secret ≥ 32 byte casuali. Per Holdup non servono RPC esposte ad `anon`. |
| R3 | Bassa | I privilegi di default di `supabase_admin` danno ancora `ALL` ad `anon` e `authenticated` sulle tabelle che crea lui. | Una tabella creata da quel ruolo nascerebbe aperta (RLS resta l'ultima barriera). | Creare tabelle solo via migrazioni, come già si fa. Su Holdup aggiungere un check nel lint o in CI. |
| R4 | Bassa | La pulizia del cestino gira a ogni caricamento di `/admin`. | Query inutili, ~7 ms. | Accettabile. In alternativa un cron `pg_cron` giornaliero. |
| R5 | Info | Il bucket si chiama `merch` ma contiene anche `highlights/`. | Solo confusione nei nomi. | Su Holdup: bucket `solar` con cartelle `logos/`, `works/`, `covers/`. |
| R6 | Info | Pagine `home-test*` e `home-test-color` ancora nel repo. | Rumore, possibile indicizzazione. | Fuori ambito per Holdup. |
| R7 | Da verificare | Dalle query non si vede la configurazione Auth (registrazioni aperte? protezione password trapelate?). | Con le registrazioni aperte chiunque crea un utente; non diventa admin, ma consuma risorse. | Dashboard → Auth: disattivare "Allow new users to sign up" e attivare "Leaked password protection". |

**Nessun rilievo alto o critico.**

---

## 5. Applicazione a Holdup Solar

### 5.1 Cosa si copia così com'è (adattando i nomi)

- `lib/supabase/{env,public,server,browser}.ts`, `lib/admin/{auth,form,publish,trash,images,links,paths}.ts`, `lib/admin/compress-image.ts`.
- Migrazioni di base: `is_admin()`, `set_updated_at()`, `reorder_rows()` (con la lista delle tabelle Solar), `notify_site_revalidate()` + trigger, `least_privilege_grants`, `backup_reader`.
- `/api/revalidate` + `site-secret.ts`.
- Componenti admin: `SortableList`, `ImageField`, `useUnsavedChanges`, `Notice`, `ActionForm`, `RowActions`, `StatusBadge`, `TrashPanel`, `Sidebar` (con le voci Solar), login, password dimenticata, reset password.
- Anteprima con Draft Mode.
- Workflow di backup.

### 5.2 Modello dati Solar

Tutte le tabelle hanno in comune `id uuid`, `position int`, `is_published bool`, `deleted_at timestamptz`, `created_at`, `updated_at`. I testi sono in due colonne `_it` / `_en`; se `_en` è vuoto il sito mostra l'italiano.

| Tabella | Campi specifici | Genitore |
|---|---|---|
| `solar_clients` | `slug` (unico), `name`, `sector_it/en`, `description_it/en`, `logo_path`, `website` | — |
| `solar_works` | `client_id`, `title_it/en`, `services` (jsonb `[{it,en}]`), `image_path`, `video_url`, `description_it/en`, `result_it/en`, `is_featured` | `solar_clients` |
| `solar_videos` | `client_id`, `title_it/en`, `category` (`ads`/`autorita`/`prodotto`), `url` (regex YouTube/Vimeo/Bunny), `cover_path` | `solar_clients` |
| `solar_case_studies` | `slug`, `client_id`, `title`, `sector_it/en`, `subtitle_it/en`, `highlight_value`, `highlight_label_it/en`, `situation_it/en`, `actions` jsonb, `results` jsonb, `quote_it/en`, `quote_author` | `solar_clients` |
| `solar_case_study_videos` | `case_study_id`, `video_id`, `position` | ponte |
| `solar_settings` | riga unica: `stats` jsonb, `showreel_url`, `phone`, `email`, `offices` jsonb | — |

- Le policy pubbliche seguono la stessa regola di luca-agnelli: si vede solo se pubblicato, non cestinato e con il cliente pubblicato.
- Storage: bucket `solar`, 1 MB, jpg/png/webp (loghi in PNG/WebP trasparenti, niente SVG).

### 5.3 Cache Holdup

- Tag unico `solar`. `publish("solar")` ricostruisce `/it/solar`, `/en/solar` e le liste IT/EN; le pagine di dettaglio si rigenerano alla visita successiva.
- `getSolarContent()` restituisce tutto in una lettura e fornisce le funzioni di accesso usate oggi da `src/data/solar.ts` (`getClient`, `getWorksByClient`, …): le pagine non cambiano.
- `generateStaticParams` delle pagine `[slug]` legge da Supabase. `dynamicParams` passa a `true`, così un cliente nuovo funziona senza redeploy.

### 5.4 Prerequisiti su Holdup (da fare prima del backend)

1. **Next 16.2.1 → 16.4.x**: allinearsi a luca-agnelli e alle correzioni di sicurezza.
2. **`cacheComponents` e `<html lang>`**: oggi `src/app/layout.tsx` legge `headers()` (`x-locale`). Con `cacheComponents` questo fa fallire il build. Serve un refactor:
   - `<html>` passa in `[locale]/layout.tsx`, che diventa root layout;
   - `concessionari`, `mail-preview` e `not-found` ricevono un proprio root layout tramite route group;
   - da `proxy.ts` sparisce `x-locale`.
   Gli URL non cambiano.
3. **`proxy.ts`**: aggiungere il rinnovo della sessione Supabase e il controllo admin su `/admin/:path*`.
4. **`.env.local` di Holdup**: contiene ancora `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` di un progetto vecchio (`heavtyeszzfxytkpzkdh`), non usati dal codice (rimossi nel commit `de2d879`) e non presenti negli account CLI attuali. Vanno sostituiti con quelli del nuovo progetto e la vecchia service role key va revocata o il progetto chiuso. **Il nuovo setup non usa la service role key.**
5. **Header:** oggi `X-Frame-Options: SAMEORIGIN`. Per `/admin` va bene `DENY` + `frame-ancestors 'none'` come in luca-agnelli.

### 5.5 Da non copiare

Sync Spotify, `release_overrides`, Instagram, Bandsintown/tour, crop delle immagini (non serve a Solar: le copertine sono a formato fisso), pagine di prova.

---

## 6. Prossimi passi proposti

1. Prerequisiti 5.4 (upgrade Next, refactor root layout, proxy). Va verificato che il sito attuale resti identico.
2. Nuovo progetto Supabase "Holdup" e migrazioni Solar, con prova a vuoto prima e verifica RLS dopo.
3. Popolare il DB con i contenuti attuali di `src/data/solar.ts`.
4. Data layer con cache e passaggio delle pagine da `src/data/solar.ts` a `getSolarContent()`.
5. `/admin` (clienti, lavori, video, case study, impostazioni, cestino) con riordino, mostra/nascondi e anteprima.
6. Webhook revalidate (Vault) e backup settimanale.
7. Admin con 2FA (R1), registrazioni chiuse, SMTP personalizzato per il reset password.
