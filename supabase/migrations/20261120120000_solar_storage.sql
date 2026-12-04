-- Bucket pubblico "solar" per le immagini caricate da /admin: loghi clienti (logos/), copertine dei lavori
-- (works/) e dei video (covers/). Limiti uguali a src/lib/admin/compress-image.ts: 1 MB, jpg/png/webp.
-- Niente SVG: un SVG può contenere script.

INSERT INTO "storage"."buckets" ("id", "name", "public", "file_size_limit", "allowed_mime_types")
VALUES ('solar', 'solar', true, 1048576, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT ("id") DO UPDATE SET
  "public" = EXCLUDED."public",
  "file_size_limit" = EXCLUDED."file_size_limit",
  "allowed_mime_types" = EXCLUDED."allowed_mime_types";

-- Solo gli admin caricano, sostituiscono, elencano e cancellano. I visitatori leggono via URL pubblico (bucket
-- pubblico, senza RLS). La SELECT serve agli admin: senza, delete e list di Storage non vedono i file.
CREATE POLICY "Admins upload solar images" ON "storage"."objects" FOR INSERT TO "authenticated"
  WITH CHECK ("bucket_id" = 'solar' AND "public"."is_admin"() AND "name" ~ '^(logos|works|covers)/[A-Za-z0-9-]+\.(jpg|png|webp)$');

CREATE POLICY "Admins update solar images" ON "storage"."objects" FOR UPDATE TO "authenticated"
  USING ("bucket_id" = 'solar' AND "public"."is_admin"())
  WITH CHECK ("bucket_id" = 'solar' AND "public"."is_admin"());

CREATE POLICY "Admins delete solar images" ON "storage"."objects" FOR DELETE TO "authenticated"
  USING ("bucket_id" = 'solar' AND "public"."is_admin"());

CREATE POLICY "Admins read solar images" ON "storage"."objects" FOR SELECT TO "authenticated"
  USING ("bucket_id" = 'solar' AND "public"."is_admin"());
