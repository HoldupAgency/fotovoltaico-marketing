-- Video caricati da /admin (showreel e reel della libreria), oltre ai link YouTube/Vimeo/Bunny.
-- I video vengono compressi nel browser prima dell'upload (src/lib/admin/compress-video.ts): MP4 H.264, max 1080p.
--
-- Limiti pensati per il piano Free di Supabase (1 GB di spazio, 50 MB per file, 5 GB/mese di traffico):
--   foto  → bucket "solar", 3 MB per file (dopo la compressione stanno sotto i 2 MB)
--   video → bucket "solar-video", 45 MB per file (sotto il tetto di 50 MB del piano Free)
-- Lo spazio usato si legge con public.solar_storage_usage() e compare nell'admin con gli avvisi.

-- Foto: un po' più di margine per copertine e loghi PNG trasparenti.
UPDATE "storage"."buckets" SET "file_size_limit" = 3145728 WHERE "id" = 'solar';

INSERT INTO "storage"."buckets" ("id", "name", "public", "file_size_limit", "allowed_mime_types")
VALUES ('solar-video', 'solar-video', true, 47185920, ARRAY['video/mp4'])
ON CONFLICT ("id") DO UPDATE SET
  "public" = EXCLUDED."public",
  "file_size_limit" = EXCLUDED."file_size_limit",
  "allowed_mime_types" = EXCLUDED."allowed_mime_types";

-- Le foto ammettono anche posters/ (fotogramma di copertina dei video caricati).
DROP POLICY IF EXISTS "Admins upload solar images" ON "storage"."objects";
CREATE POLICY "Admins upload solar images" ON "storage"."objects" FOR INSERT TO "authenticated"
  WITH CHECK ("bucket_id" = 'solar' AND "public"."is_admin"() AND "name" ~ '^(logos|works|covers|posters)/[A-Za-z0-9-]+\.(jpg|png|webp)$');

CREATE POLICY "Admins upload solar videos" ON "storage"."objects" FOR INSERT TO "authenticated"
  WITH CHECK ("bucket_id" = 'solar-video' AND "public"."is_admin"() AND "name" ~ '^(showreel|reels)/[A-Za-z0-9-]+\.mp4$');
CREATE POLICY "Admins update solar videos" ON "storage"."objects" FOR UPDATE TO "authenticated"
  USING ("bucket_id" = 'solar-video' AND "public"."is_admin"())
  WITH CHECK ("bucket_id" = 'solar-video' AND "public"."is_admin"());
CREATE POLICY "Admins delete solar videos" ON "storage"."objects" FOR DELETE TO "authenticated"
  USING ("bucket_id" = 'solar-video' AND "public"."is_admin"());
CREATE POLICY "Admins read solar videos" ON "storage"."objects" FOR SELECT TO "authenticated"
  USING ("bucket_id" = 'solar-video' AND "public"."is_admin"());

CREATE OR REPLACE FUNCTION "public"."is_video_path"("path" "text", "folder" "text") RETURNS boolean
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select path ~ ('^' || folder || '/[A-Za-z0-9-]+\.mp4$');
$$;

GRANT EXECUTE ON FUNCTION "public"."is_video_path"("text", "text") TO "authenticated", "service_role";

-- Showreel caricato (ha la precedenza sul link) e il suo poster.
ALTER TABLE "public"."solar_settings"
  ADD COLUMN "showreel_path" "text" CHECK ("public"."is_video_path"("showreel_path", 'showreel')),
  ADD COLUMN "showreel_poster_path" "text" CHECK ("public"."is_image_path"("showreel_poster_path", 'posters'));

-- Reel caricato (ha la precedenza sul link). La copertina resta cover_path: se manca, si usa il poster.
ALTER TABLE "public"."solar_videos"
  ADD COLUMN "video_path" "text" CHECK ("public"."is_video_path"("video_path", 'reels')),
  ADD COLUMN "poster_path" "text" CHECK ("public"."is_image_path"("poster_path", 'posters'));

-- Spazio usato (byte e numero di file per bucket) e dimensione del database, solo per gli admin.
-- SECURITY DEFINER: legge storage.objects e pg_database_size senza dare questi permessi agli utenti.
CREATE OR REPLACE FUNCTION "public"."solar_storage_usage"() RETURNS "jsonb"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can read usage' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'buckets', coalesce((
      select jsonb_object_agg(bucket_id, jsonb_build_object('bytes', bytes, 'files', files))
      from (
        select bucket_id, coalesce(sum((metadata->>'size')::bigint), 0) as bytes, count(*) as files
        from storage.objects group by bucket_id
      ) b
    ), '{}'::jsonb),
    'total_bytes', (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects),
    'database_bytes', pg_database_size(current_database())
  );
end;
$$;

REVOKE ALL ON FUNCTION "public"."solar_storage_usage"() FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."solar_storage_usage"() TO "authenticated";
