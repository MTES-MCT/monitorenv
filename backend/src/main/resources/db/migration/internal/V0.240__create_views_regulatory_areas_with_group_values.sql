-- Fields of a regulatory areas group applied by default to the regulatory areas of the group
ALTER TABLE regulatory_areas
    ADD COLUMN propagated_fields text[] NOT NULL DEFAULT '{}';

-- Fields for which a regulatory area uses the value of its group.
-- The group value is also written in the regulatory area columns (denormalized), so that all reads keep working.
ALTER TABLE regulatory_areas
    ADD COLUMN inherited_fields text[] NOT NULL DEFAULT '{}';


-- A regulatory area stores only its own values. For each field listed in its `inherited_fields`, the value of its
-- group is displayed in addition to its own value:
-- - resume and periods: the group text, then the regulatory area text, separated by a blank line;
-- - themes and tags: the union of the group ones and of the regulatory area ones.
-- These views compute the displayed values, for the reads that do not go through the backend domain
-- (vector tiles, pipeline, open data). The same rules are implemented in `PropagatedFieldEnum`.

-- Removes the values copied from the group into the regulatory areas that inherit them
-- (the group value was previously copied into the regulatory area)
UPDATE regulatory_areas zone
SET resume = NULL
FROM regulatory_areas_group rag
         JOIN regulatory_areas grp ON grp.id = rag.group_id
WHERE rag.regulatory_area_id = zone.id
  AND 'RESUME' = ANY (zone.inherited_fields)
  AND zone.resume IS NOT DISTINCT FROM grp.resume;

UPDATE regulatory_areas zone
SET authorization_periods = NULL
FROM regulatory_areas_group rag
         JOIN regulatory_areas grp ON grp.id = rag.group_id
WHERE rag.regulatory_area_id = zone.id
  AND 'AUTHORIZATION_PERIODS' = ANY (zone.inherited_fields)
  AND zone.authorization_periods IS NOT DISTINCT FROM grp.authorization_periods;

UPDATE regulatory_areas zone
SET prohibition_periods = NULL
FROM regulatory_areas_group rag
         JOIN regulatory_areas grp ON grp.id = rag.group_id
WHERE rag.regulatory_area_id = zone.id
  AND 'PROHIBITION_PERIODS' = ANY (zone.inherited_fields)
  AND zone.prohibition_periods IS NOT DISTINCT FROM grp.prohibition_periods;

DELETE
FROM themes_regulatory_areas zone_theme
    USING regulatory_areas zone, regulatory_areas_group rag, themes_regulatory_areas group_theme
WHERE zone.id = zone_theme.regulatory_areas_id
  AND 'THEMES' = ANY (zone.inherited_fields)
  AND rag.regulatory_area_id = zone.id
  AND group_theme.regulatory_areas_id = rag.group_id
  AND group_theme.themes_id = zone_theme.themes_id;

DELETE
FROM tags_regulatory_areas zone_tag
    USING regulatory_areas zone, regulatory_areas_group rag, tags_regulatory_areas group_tag
WHERE zone.id = zone_tag.regulatory_areas_id
  AND 'TAGS' = ANY (zone.inherited_fields)
  AND rag.regulatory_area_id = zone.id
  AND group_tag.regulatory_areas_id = rag.group_id
  AND group_tag.tags_id = zone_tag.tags_id;

-- Group text, then regulatory area text, separated by a blank line. Blank texts are ignored.
CREATE FUNCTION concat_regulatory_area_texts(group_text text, own_text text) RETURNS text
    LANGUAGE sql
    IMMUTABLE
AS
$$
SELECT NULLIF(
               concat_ws(
                       E'\n\n',
                       CASE WHEN btrim(group_text, E' \t\r\n') <> '' THEN group_text END,
                       CASE WHEN btrim(own_text, E' \t\r\n') <> '' THEN own_text END
               ),
               ''
       )
$$;

-- Resume and periods displayed for each regulatory area
CREATE VIEW regulatory_areas_with_group_values AS
SELECT zone.id,
       CASE
           WHEN 'RESUME' = ANY (zone.inherited_fields)
               THEN concat_regulatory_area_texts(grp.resume, zone.resume)
           ELSE zone.resume
           END AS resume,
       CASE
           WHEN 'AUTHORIZATION_PERIODS' = ANY (zone.inherited_fields)
               THEN concat_regulatory_area_texts(grp.authorization_periods, zone.authorization_periods)
           ELSE zone.authorization_periods
           END AS authorization_periods,
       CASE
           WHEN 'PROHIBITION_PERIODS' = ANY (zone.inherited_fields)
               THEN concat_regulatory_area_texts(grp.prohibition_periods, zone.prohibition_periods)
           ELSE zone.prohibition_periods
           END AS prohibition_periods
FROM regulatory_areas zone
         LEFT JOIN LATERAL (
    SELECT group_id
    FROM regulatory_areas_group
    WHERE regulatory_area_id = zone.id
    ORDER BY group_id
    LIMIT 1
    ) rag ON TRUE
         LEFT JOIN regulatory_areas grp ON grp.id = rag.group_id;

-- Themes displayed for each regulatory area: its own themes and, when inherited, the themes of its group
CREATE VIEW themes_regulatory_areas_with_group_values AS
SELECT regulatory_areas_id, themes_id
FROM themes_regulatory_areas
UNION
SELECT zone.id AS regulatory_areas_id, group_theme.themes_id
FROM regulatory_areas zone
         JOIN regulatory_areas_group rag ON rag.regulatory_area_id = zone.id
         JOIN themes_regulatory_areas group_theme ON group_theme.regulatory_areas_id = rag.group_id
WHERE 'THEMES' = ANY (zone.inherited_fields);

-- Tags displayed for each regulatory area: its own tags and, when inherited, the tags of its group
CREATE VIEW tags_regulatory_areas_with_group_values AS
SELECT regulatory_areas_id, tags_id
FROM tags_regulatory_areas
UNION
SELECT zone.id AS regulatory_areas_id, group_tag.tags_id
FROM regulatory_areas zone
         JOIN regulatory_areas_group rag ON rag.regulatory_area_id = zone.id
         JOIN tags_regulatory_areas group_tag ON group_tag.regulatory_areas_id = rag.group_id
WHERE 'TAGS' = ANY (zone.inherited_fields);
