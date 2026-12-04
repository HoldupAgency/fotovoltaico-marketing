# Holdup Solar · /admin

Pannello per gestire il sito (`/it`, `/en`): clienti (loghi), lavori, video, case study, numeri e showreel, in italiano e inglese.
Struttura ripresa da luca-agnelli: vedi `docs/AUDIT-LUCA-AGNELLI-BACKEND.md`.

## Come funziona

| Pezzo | Dove |
|---|---|
| Schema, RLS, storage, webhook, seed | `supabase/migrations/2026112010*` … `2026112015*` (progetto `frbjmrvnkzbinppxhfwi`) |
| Lettura pubblica in cache (tag `solar`) | `src/lib/solar/content.ts` |
| Anteprima bozze (Draft Mode) | `src/lib/solar/preview.ts`, `/admin/preview` |
| Salvataggi | `src/lib/admin/actions/*.ts` → `publish()` (`src/lib/admin/publish.ts`) |
| Pannelli e form | `src/components/admin/**` |
| Sessione e accesso | `src/proxy.ts`, `requireAdmin()`, `public.is_admin()` |
| Modifiche fuori dall'admin | trigger Postgres → `POST /api/revalidate` |

Un salvataggio in /admin è online alla visita successiva, in entrambe le lingue. Se Supabase non risponde, il sito continua a mostrare l'ultima versione buona.

## Setup (una volta sola)

### 1. Variabili su Vercel
Project → Settings → Environment Variables (Production e Preview):

```
NEXT_PUBLIC_SUPABASE_URL=https://frbjmrvnkzbinppxhfwi.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
REVALIDATE_SECRET=<stringa casuale, almeno 32 caratteri>
```

**Non serve** e non va messa nessuna service role / secret key. Si può togliere `SUPABASE_SERVICE_ROLE_KEY` (progetto vecchio `heavtyeszzfxytkpzkdh`) da `.env.local` e da Vercel, poi revocare quella chiave o chiudere il progetto.

### 2. Account admin
1. Supabase → Authentication → Users → **Add user** (email e password, "Auto confirm user").
2. Dagli il ruolo admin (SQL Editor):
   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
   where email = 'nome@dominio.it';
   ```
3. L'utente esce e rientra in /admin (il ruolo è nel token di sessione).

Un account senza ruolo admin vede solo "Questo account non ha accesso all'admin".

### 3. Auth (Supabase → Authentication)
- **Sign In / Providers → Email**: disattiva "Allow new users to sign up". Gli admin si creano solo come al punto 2.
- **Password security**: attiva "Leaked password protection" e una lunghezza minima di 10 caratteri.
- **URL Configuration**: Site URL `https://fotovoltaicomarketing.it`; tra i Redirect URLs `https://fotovoltaicomarketing.it/admin/auth/confirm`, la versione www, `https://fotovoltaico-marketing.vercel.app/admin/auth/confirm` e `http://localhost:3000/admin/auth/confirm`.
- **Email Templates → Reset Password**: link `{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` (funziona da qualsiasi dispositivo), testo in italiano.
- **SMTP Settings**: Resend (`smtp.resend.com`, utente `resend`, password = `RESEND_API_KEY`), mittente `Holdup Solar <info@bookings.holdupagency.it>`.

### 4. Webhook di revalidate (facoltativo, consigliato)
Fa vedere subito anche le modifiche fatte dal Table Editor o via SQL. SQL Editor:

```sql
select vault.create_secret('https://www.holdupagency.it/api/revalidate', 'site_revalidate_url');
select vault.create_secret('<stesso valore di REVALIDATE_SECRET>', 'site_revalidate_secret');
```

Senza, quelle modifiche compaiono comunque entro un'ora. Le modifiche fatte da /admin sono immediate in ogni caso.

### 5. Backup (facoltativo)
Il ruolo di sola lettura `backup_reader` esiste già (senza password). Per un backup settimanale come in luca-agnelli:

```sql
alter role backup_reader with login password '<password lunga>';
```

Poi puoi copiare il workflow `.github/workflows/backup.yml` di luca-agnelli con il secret `SUPABASE_BACKUP_DB_URL` e il bucket `solar`.

## Uso quotidiano
- **Clienti**: nome, logo (PNG trasparente, chiaro), settore, descrizione, sito. Nascondere un cliente nasconde anche i suoi lavori, video e case study.
- **Lavori**: in home compaiono i primi tre dell'elenco (il primo in grande).
- **Video**: si incolla il link YouTube/Vimeo/Bunny e si carica una copertina verticale; in home compaiono i primi otto.
- **Case study**: situazione iniziale → cosa abbiamo fatto → risultati, video collegati; in home compare il primo.
- **Numeri e showreel**: le quattro cifre della home e il link dello showreel.
- **Cestino**: tutto ciò che si elimina resta recuperabile per 30 giorni.
- **Anteprima ↗**: apre il sito con anche gli elementi nascosti, marcati "Nascosto".

## Sviluppo
- Nuove migrazioni in `supabase/migrations/`, poi `supabase db push --linked` (prima con `--dry-run`).
- Le tabelle nuove nascono senza permessi per `anon` e `authenticated`: ogni migrazione concede solo ciò che serve.
- Le pagine `[slug]` prerenderizzano i clienti e i case study esistenti al build; quelli aggiunti dopo si generano alla prima visita.
