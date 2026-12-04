-- Utente di sola lettura per il backup settimanale (docs/BACKUP.md).
-- Creato senza password, quindi non può accedere solo da questo file: la password si imposta a parte
-- (ALTER ROLE backup_reader WITH LOGIN PASSWORD '…') e sta solo nel secret del backup.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'backup_reader') THEN
    CREATE ROLE "backup_reader" NOLOGIN;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA "public" TO "backup_reader";
GRANT SELECT ON ALL TABLES IN SCHEMA "public" TO "backup_reader";
-- Anche le tabelle aggiunte in futuro.
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT SELECT ON TABLES TO "backup_reader";

-- RLS nasconde a tutti tranne agli admin le righe nascoste e cestinate; il backup deve vederle tutte.
CREATE POLICY "Backup reads all" ON "public"."solar_clients" FOR SELECT TO "backup_reader" USING (true);
CREATE POLICY "Backup reads all" ON "public"."solar_works" FOR SELECT TO "backup_reader" USING (true);
CREATE POLICY "Backup reads all" ON "public"."solar_videos" FOR SELECT TO "backup_reader" USING (true);
CREATE POLICY "Backup reads all" ON "public"."solar_case_studies" FOR SELECT TO "backup_reader" USING (true);
