-- Holdup Solar (/[locale]/solar), gestito da /admin: clienti, lavori, video, case study e impostazioni.
--
-- Ogni contenuto ha position (ordine scelto in /admin), is_published (mostra/nascondi) e deleted_at (cestino:
-- recuperabile per 30 giorni, poi cancellato dall'app, vedi src/lib/admin/trash.ts).
-- I testi sono in due lingue: *_it obbligatorio, *_en facoltativo (vuoto = il sito mostra l'italiano).
-- Le immagini sono percorsi nel bucket "solar" (migrazione storage), mai URL liberi.

-- Link di hosting video ammessi: YouTube, Vimeo, Bunny Stream. Vuoto = "video in arrivo".
CREATE OR REPLACE FUNCTION "public"."is_video_url"("url" "text") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select url = '' or url ~ '^https://((www|m)\.)?(youtube\.com|youtu\.be|vimeo\.com|player\.vimeo\.com|iframe\.mediadelivery\.net|player\.mediadelivery\.net)/\S+$';
$$;

GRANT EXECUTE ON FUNCTION "public"."is_video_url"("text") TO "authenticated", "service_role";

CREATE OR REPLACE FUNCTION "public"."is_image_path"("path" "text", "folder" "text") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select path ~ ('^' || folder || '/[A-Za-z0-9-]+\.(jpg|png|webp)$');
$$;

GRANT EXECUTE ON FUNCTION "public"."is_image_path"("text", "text") TO "authenticated", "service_role";

-- Clienti ------------------------------------------------------------------------------------------------

CREATE TABLE "public"."solar_clients" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL PRIMARY KEY,
    "slug" "text" NOT NULL CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length("slug") <= 60),
    "name" "text" NOT NULL CHECK ("name" <> '' AND length("name") <= 80),
    "sector_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("sector_it") <= 80),
    "sector_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("sector_en") <= 80),
    "description_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("description_it") <= 400),
    "description_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("description_en") <= 400),
    "logo_path" "text" CHECK ("public"."is_image_path"("logo_path", 'logos')),
    "website" "text" DEFAULT ''::"text" NOT NULL CHECK ("website" = '' OR "website" ~ '^https?://\S+\.\S+$'),
    "position" integer DEFAULT 0 NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "deleted_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

-- Lo slug è l'URL della pagina cliente: unico anche tra i cestinati, così un ripristino non crea doppioni.
CREATE UNIQUE INDEX "solar_clients_slug" ON "public"."solar_clients" ("slug");
CREATE INDEX "solar_clients_position" ON "public"."solar_clients" ("position");
CREATE INDEX "solar_clients_trashed" ON "public"."solar_clients" ("deleted_at") WHERE "deleted_at" IS NOT NULL;

-- Lavori ("Cosa abbiamo fatto, per chi") -------------------------------------------------------------------

CREATE TABLE "public"."solar_works" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL PRIMARY KEY,
    "client_id" "uuid" NOT NULL REFERENCES "public"."solar_clients"("id") ON DELETE CASCADE,
    "title_it" "text" NOT NULL CHECK ("title_it" <> '' AND length("title_it") <= 120),
    "title_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("title_en") <= 120),
    -- [{ "it": "Meta Ads", "en": "Meta Ads" }, …]
    "services" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL CHECK ("jsonb_typeof"("services") = 'array' AND "jsonb_array_length"("services") <= 12),
    "image_path" "text" CHECK ("public"."is_image_path"("image_path", 'works')),
    "video_url" "text" DEFAULT ''::"text" NOT NULL CHECK ("public"."is_video_url"("video_url")),
    "description_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("description_it") <= 1000),
    "description_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("description_en") <= 1000),
    "result_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("result_it") <= 80),
    "result_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("result_en") <= 80),
    "position" integer DEFAULT 0 NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "deleted_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

CREATE INDEX "solar_works_client" ON "public"."solar_works" ("client_id");
CREATE INDEX "solar_works_position" ON "public"."solar_works" ("position");
CREATE INDEX "solar_works_trashed" ON "public"."solar_works" ("deleted_at") WHERE "deleted_at" IS NOT NULL;

-- Video ("Un angolo per ogni lead") ----------------------------------------------------------------------

CREATE TABLE "public"."solar_videos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL PRIMARY KEY,
    "client_id" "uuid" NOT NULL REFERENCES "public"."solar_clients"("id") ON DELETE CASCADE,
    "title_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("title_it") <= 120),
    "title_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("title_en") <= 120),
    "category" "text" NOT NULL CHECK ("category" IN ('ads', 'authority', 'product')),
    "url" "text" DEFAULT ''::"text" NOT NULL CHECK ("public"."is_video_url"("url")),
    "cover_path" "text" CHECK ("public"."is_image_path"("cover_path", 'covers')),
    "position" integer DEFAULT 0 NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "deleted_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

CREATE INDEX "solar_videos_client" ON "public"."solar_videos" ("client_id");
CREATE INDEX "solar_videos_position" ON "public"."solar_videos" ("position");
CREATE INDEX "solar_videos_trashed" ON "public"."solar_videos" ("deleted_at") WHERE "deleted_at" IS NOT NULL;

-- Case study (situazione iniziale → cosa abbiamo fatto → risultati) --------------------------------------

CREATE TABLE "public"."solar_case_studies" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL PRIMARY KEY,
    "slug" "text" NOT NULL CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length("slug") <= 60),
    "client_id" "uuid" NOT NULL REFERENCES "public"."solar_clients"("id") ON DELETE CASCADE,
    "title" "text" NOT NULL CHECK ("title" <> '' AND length("title") <= 80),
    "sector_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("sector_it") <= 80),
    "sector_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("sector_en") <= 80),
    "subtitle_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("subtitle_it") <= 400),
    "subtitle_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("subtitle_en") <= 400),
    "highlight_value" "text" DEFAULT ''::"text" NOT NULL CHECK (length("highlight_value") <= 16),
    "highlight_label_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("highlight_label_it") <= 80),
    "highlight_label_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("highlight_label_en") <= 80),
    "situation_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("situation_it") <= 2000),
    "situation_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("situation_en") <= 2000),
    -- [{ "it": "…", "en": "…" }, …]
    "actions" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL CHECK ("jsonb_typeof"("actions") = 'array' AND "jsonb_array_length"("actions") <= 12),
    -- [{ "value": "2M€+", "it": "Lead generati", "en": "Leads generated" }, …]
    "results" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL CHECK ("jsonb_typeof"("results") = 'array' AND "jsonb_array_length"("results") <= 8),
    "quote_it" "text" DEFAULT ''::"text" NOT NULL CHECK (length("quote_it") <= 600),
    "quote_en" "text" DEFAULT ''::"text" NOT NULL CHECK (length("quote_en") <= 600),
    "quote_author" "text" DEFAULT ''::"text" NOT NULL CHECK (length("quote_author") <= 120),
    -- Video della campagna (solar_videos.id), nell'ordine scelto. Quelli cestinati o nascosti vengono saltati.
    "video_ids" "uuid"[] DEFAULT '{}'::"uuid"[] NOT NULL CHECK (cardinality("video_ids") <= 12),
    "position" integer DEFAULT 0 NOT NULL,
    "is_published" boolean DEFAULT true NOT NULL,
    "deleted_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

CREATE UNIQUE INDEX "solar_case_studies_slug" ON "public"."solar_case_studies" ("slug");
CREATE INDEX "solar_case_studies_client" ON "public"."solar_case_studies" ("client_id");
CREATE INDEX "solar_case_studies_position" ON "public"."solar_case_studies" ("position");
CREATE INDEX "solar_case_studies_trashed" ON "public"."solar_case_studies" ("deleted_at") WHERE "deleted_at" IS NOT NULL;

-- Impostazioni (una sola riga) -----------------------------------------------------------------------------

CREATE TABLE "public"."solar_settings" (
    "id" boolean DEFAULT true NOT NULL PRIMARY KEY CHECK ("id"),
    -- [{ "value": 40, "suffix": "+", "it": "Aziende clienti", "en": "Client companies" }, …] (max 4: una riga della griglia)
    "stats" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL CHECK ("jsonb_typeof"("stats") = 'array' AND "jsonb_array_length"("stats") <= 4),
    "showreel_url" "text" DEFAULT ''::"text" NOT NULL CHECK ("public"."is_video_url"("showreel_url")),
    "phone" "text" DEFAULT ''::"text" NOT NULL CHECK (length("phone") <= 40),
    "email" "text" DEFAULT ''::"text" NOT NULL CHECK ("email" = '' OR "email" ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

-- Trigger updated_at ---------------------------------------------------------------------------------------

CREATE TRIGGER "solar_clients_updated_at" BEFORE UPDATE ON "public"."solar_clients" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();
CREATE TRIGGER "solar_works_updated_at" BEFORE UPDATE ON "public"."solar_works" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();
CREATE TRIGGER "solar_videos_updated_at" BEFORE UPDATE ON "public"."solar_videos" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();
CREATE TRIGGER "solar_case_studies_updated_at" BEFORE UPDATE ON "public"."solar_case_studies" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();
CREATE TRIGGER "solar_settings_updated_at" BEFORE UPDATE ON "public"."solar_settings" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();

-- RLS ------------------------------------------------------------------------------------------------------

ALTER TABLE "public"."solar_clients" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."solar_works" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."solar_videos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."solar_case_studies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."solar_settings" ENABLE ROW LEVEL SECURITY;

-- Un contenuto è pubblico se è pubblicato, non è nel cestino e anche il suo cliente lo è.
CREATE OR REPLACE FUNCTION "public"."solar_client_is_live"("client" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (select 1 from public.solar_clients c where c.id = client and c.is_published and c.deleted_at is null);
$$;

REVOKE ALL ON FUNCTION "public"."solar_client_is_live"("uuid") FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."solar_client_is_live"("uuid") TO "anon", "authenticated", "service_role";

CREATE POLICY "Published clients are public" ON "public"."solar_clients" FOR SELECT TO "anon", "authenticated"
  USING ("public"."is_admin"() OR ("is_published" AND "deleted_at" IS NULL));
CREATE POLICY "Admins manage clients" ON "public"."solar_clients" TO "authenticated"
  USING ("public"."is_admin"()) WITH CHECK ("public"."is_admin"());

CREATE POLICY "Published works of live clients are public" ON "public"."solar_works" FOR SELECT TO "anon", "authenticated"
  USING ("public"."is_admin"() OR ("is_published" AND "deleted_at" IS NULL AND "public"."solar_client_is_live"("client_id")));
CREATE POLICY "Admins manage works" ON "public"."solar_works" TO "authenticated"
  USING ("public"."is_admin"()) WITH CHECK ("public"."is_admin"());

CREATE POLICY "Published videos of live clients are public" ON "public"."solar_videos" FOR SELECT TO "anon", "authenticated"
  USING ("public"."is_admin"() OR ("is_published" AND "deleted_at" IS NULL AND "public"."solar_client_is_live"("client_id")));
CREATE POLICY "Admins manage videos" ON "public"."solar_videos" TO "authenticated"
  USING ("public"."is_admin"()) WITH CHECK ("public"."is_admin"());

CREATE POLICY "Published case studies of live clients are public" ON "public"."solar_case_studies" FOR SELECT TO "anon", "authenticated"
  USING ("public"."is_admin"() OR ("is_published" AND "deleted_at" IS NULL AND "public"."solar_client_is_live"("client_id")));
CREATE POLICY "Admins manage case studies" ON "public"."solar_case_studies" TO "authenticated"
  USING ("public"."is_admin"()) WITH CHECK ("public"."is_admin"());

CREATE POLICY "Solar settings are public" ON "public"."solar_settings" FOR SELECT TO "anon", "authenticated" USING (true);
-- Solo aggiornamento: la riga non si crea né si cancella dall'app.
CREATE POLICY "Admins update solar settings" ON "public"."solar_settings" FOR UPDATE TO "authenticated"
  USING ("public"."is_admin"()) WITH CHECK ("public"."is_admin"());

-- Permessi: i visitatori leggono soltanto; gli admin scrivono attraverso le policy. Niente TRUNCATE (ignora RLS).
GRANT SELECT ON TABLE "public"."solar_clients", "public"."solar_works", "public"."solar_videos", "public"."solar_case_studies", "public"."solar_settings" TO "anon";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "public"."solar_clients", "public"."solar_works", "public"."solar_videos", "public"."solar_case_studies" TO "authenticated";
GRANT SELECT, UPDATE ON TABLE "public"."solar_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."solar_clients", "public"."solar_works", "public"."solar_videos", "public"."solar_case_studies", "public"."solar_settings" TO "service_role";

-- Riordino in /admin (trascinamento e frecce): tutto l'elenco in una sola istruzione, mai a metà.
-- Gira con i permessi di chi chiama: RLS vale comunque, e solo gli admin possono usarla.
CREATE OR REPLACE FUNCTION "public"."reorder_rows"("target" "text", "ids" "uuid"[]) RETURNS integer
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  updated integer;
begin
  if not public.is_admin() then
    raise exception 'Only admins can reorder' using errcode = '42501';
  end if;
  if target not in ('solar_clients', 'solar_works', 'solar_videos', 'solar_case_studies') then
    raise exception 'Unknown table %', target using errcode = '22023';
  end if;
  if ids is null or cardinality(ids) = 0 or cardinality(ids) <> cardinality(array(select distinct unnest(ids))) then
    raise exception 'ids must be a non-empty list without duplicates' using errcode = '22023';
  end if;
  -- Position = indice nell'elenco, da 0.
  execute format('update public.%I set position = array_position($1, id) - 1 where id = any($1)', target) using ids;
  get diagnostics updated = row_count;
  return updated;
end;
$$;

REVOKE ALL ON FUNCTION "public"."reorder_rows"("text", "uuid"[]) FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."reorder_rows"("text", "uuid"[]) TO "authenticated";
