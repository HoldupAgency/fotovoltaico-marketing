-- Fondamenta del database Holdup (stesse scelte di luca-agnelli, docs/AUDIT-LUCA-AGNELLI-BACKEND.md).
--
-- Admin: auth.users.raw_app_meta_data->>'role' = 'admin' (app_metadata non è modificabile dall'utente).
-- Lo stesso controllo gira in tre punti: proxy.ts, requireAdmin() e qui nelle policy (public.is_admin()).

CREATE OR REPLACE FUNCTION "public"."is_admin"() RETURNS boolean
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

GRANT EXECUTE ON FUNCTION "public"."is_admin"() TO "anon", "authenticated", "service_role";

CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Le tabelle nuove nascono senza permessi per anon e authenticated: ogni migrazione concede solo ciò che
-- le sue policy richiedono. Le funzioni nuove non sono eseguibili da anon finché non viene concesso.
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON TABLES FROM "anon", "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON FUNCTIONS FROM PUBLIC, "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM "anon", "authenticated";
