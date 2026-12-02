-- Deletes two tables that are not used by Monitorenv.
-- They were not created by a migration (added by hand or by a Metabase upload),
-- so they only exist in some databases : `IF EXISTS` makes this migration run
-- without error everywhere, including on new databases and in tests.
--
-- No `CASCADE` : if a view or another object still depends on one of these
-- tables, the migration fails instead of silently deleting that object.
DROP TABLE IF EXISTS public.communes_littorales;
DROP TABLE IF EXISTS public.limites_maritimes_polynomes;

DROP TABLE IF EXISTS metabase_uploads.communes_littorales;
DROP TABLE IF EXISTS metabase_uploads.limites_maritimes_polynomes;
