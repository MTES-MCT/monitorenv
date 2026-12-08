-- Table filled by the `Monitorenv - Scrape legicem` pipeline flow.
-- It holds the two latest scrapings of Legicem (`latest` and `previous`), with one
-- row per downloadable document of each Legicem page (or one row with null
-- document fields for pages without any document).
--
-- `IF NOT EXISTS` : this table was first created by a migration of a branch that
-- was deployed before being merged. This migration must also run without error
-- on databases where the type and the table already exist.
DO $$
BEGIN
    CREATE TYPE public.legicem_extraction_occurence AS ENUM ('latest', 'previous');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS public.legicem (
    extraction_datetime_utc TIMESTAMP NOT NULL,
    extraction_occurence legicem_extraction_occurence NOT NULL,
    page_title VARCHAR NOT NULL,
    page_url VARCHAR NOT NULL,
    document_title VARCHAR,
    document_url VARCHAR
);
