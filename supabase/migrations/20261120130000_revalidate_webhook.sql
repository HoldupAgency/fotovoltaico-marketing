-- Avvisa il sito quando cambia una tabella Solar, da qualunque parte (admin, Table Editor, SQL, migrazioni):
-- POST <sito>/api/revalidate con un secret condiviso; vedi src/app/api/revalidate/route.ts.
--
-- La configurazione sta in Supabase Vault, mai nel repo:
--   site_revalidate_url     es. https://www.holdupagency.it/api/revalidate
--   site_revalidate_secret  stesso valore di REVALIDATE_SECRET sull'hosting
-- Finché non esistono entrambi il trigger non fa nulla e le pagine si aggiornano comunque ogni ora.

CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "extensions";

CREATE OR REPLACE FUNCTION "public"."notify_site_revalidate"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  target_url text;
  secret text;
begin
  select decrypted_secret into target_url from vault.decrypted_secrets where name = 'site_revalidate_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'site_revalidate_secret';
  if target_url is null or secret is null then
    return null;
  end if;
  -- Messo in coda e inviato da pg_net dopo il commit: non rallenta né fa fallire la modifica.
  perform net.http_post(
    url := target_url,
    body := jsonb_build_object('table', tg_table_name),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-revalidate-secret', secret),
    timeout_milliseconds := 5000
  );
  return null;
end;
$$;

-- Solo i trigger la eseguono: nessuno può chiamarla dalle API.
REVOKE ALL ON FUNCTION "public"."notify_site_revalidate"() FROM PUBLIC, "anon", "authenticated";

-- Una chiamata per istruzione, non per riga: una modifica in blocco manda una sola richiesta per tabella.
CREATE TRIGGER "solar_clients_revalidate" AFTER INSERT OR UPDATE OR DELETE ON "public"."solar_clients"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."notify_site_revalidate"();
CREATE TRIGGER "solar_works_revalidate" AFTER INSERT OR UPDATE OR DELETE ON "public"."solar_works"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."notify_site_revalidate"();
CREATE TRIGGER "solar_videos_revalidate" AFTER INSERT OR UPDATE OR DELETE ON "public"."solar_videos"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."notify_site_revalidate"();
CREATE TRIGGER "solar_case_studies_revalidate" AFTER INSERT OR UPDATE OR DELETE ON "public"."solar_case_studies"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."notify_site_revalidate"();
CREATE TRIGGER "solar_settings_revalidate" AFTER INSERT OR UPDATE OR DELETE ON "public"."solar_settings"
  FOR EACH STATEMENT EXECUTE FUNCTION "public"."notify_site_revalidate"();
