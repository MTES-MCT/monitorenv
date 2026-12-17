WITH theme_agg AS (
    SELECT
        tra.regulatory_areas_id AS ra_id,
        COALESCE(parent.name, t.name) AS parent_name,
        CASE
            WHEN t.parent_id IS NOT NULL THEN t.name
        END AS child_name
    FROM themes_regulatory_areas_with_group_values tra
    JOIN themes t ON t.id = tra.themes_id
    LEFT JOIN themes parent ON parent.id = t.parent_id
),
theme_grouped AS (
    SELECT
        ra_id,
        parent_name,
        COALESCE(
            jsonb_agg(DISTINCT child_name) FILTER (WHERE child_name IS NOT NULL),
            '[]'::jsonb
        ) AS children
    FROM theme_agg
    GROUP BY ra_id, parent_name
),
theme_final AS (
    SELECT
        ra_id,
        jsonb_object_agg(parent_name, children) AS themes_json
    FROM theme_grouped
    GROUP BY ra_id
),
tag_agg AS (
    SELECT
        trt.regulatory_areas_id AS ra_id,
        COALESCE(parent.name, tag.name) AS parent_name,
        CASE
            WHEN tag.parent_id IS NOT NULL THEN tag.name
        END AS child_name
    FROM tags_regulatory_areas_with_group_values trt
    JOIN tags tag ON tag.id = trt.tags_id
    LEFT JOIN tags parent ON parent.id = tag.parent_id
),
tag_grouped AS (
    SELECT
        ra_id,
        parent_name,
        COALESCE(
            jsonb_agg(DISTINCT child_name) FILTER (WHERE child_name IS NOT NULL),
            '[]'::jsonb
        ) AS children
    FROM tag_agg
    GROUP BY ra_id, parent_name
),
tag_final AS (
    SELECT
        ra_id,
        jsonb_object_agg(parent_name, children) AS tags_json
    FROM tag_grouped
    GROUP BY ra_id
),

-- Geometries overshooting the valid longitude / latitude range by a fraction of a
-- degree are rejected by the Géoplateforme, which refuses the whole delivery.
valid_geometries AS (
    SELECT
        id,
        CASE
            WHEN ST_XMin(geom) < -180 OR ST_XMax(geom) > 180
                OR ST_YMin(geom) < -90 OR ST_YMax(geom) > 90
            -- Clipping rewrites the vertex order, so it is only applied to the
            -- geometries that need it.
            THEN ST_Multi(
                ST_Intersection(
                    ST_CurveToLine(geom),
                    ST_MakeEnvelope(-180, -90, 180, 90, 4326)
                )
            )
            ELSE ST_CurveToLine(geom)
        END AS geometry
    FROM public.regulatory_areas
)

SELECT
    ra.id,
    ra.creation::timestamp,
    -- Regulatory texts are always inherited from the group
    COALESCE(grp.url, ra.url)                                                        AS url,
    ra.layer_name,
    ra.facade,
    COALESCE(grp.ref_reg, ra.ref_reg)                                                AS ref_reg,
    GREATEST(ra.edition_bo::timestamp, ra.edition_cacem::timestamp)                  AS edition,
    ra.editeur,
    ra.source,
    ra.observation,
    COALESCE(grp.date, ra.date)::timestamp                                           AS date,
    COALESCE(grp.date_fin, ra.date_fin)::timestamp                                   AS date_fin,
    COALESCE(grp.type, ra.type)                                                      AS type,
    ST_ASTEXT(ST_CurveToLine(ra.geom))                                               AS wkt,
    displayed.resume                                                                 AS resume,
    ra.poly_name,
    ra.plan,
    valid_geometries.geometry                                                        AS geometry,
    displayed.authorization_periods                                                  AS authorization_periods,
    displayed.prohibition_periods                                                    AS prohibition_periods,
    COALESCE(grp.additional_ref_reg, ra.additional_ref_reg)                          AS additional_ref_reg,
    ra.location,
    COALESCE(theme_final.themes_json, '{}'::jsonb)                                   AS themes,
    COALESCE(tag_final.tags_json, '{}'::jsonb)                                       AS tags
FROM public.regulatory_areas ra
-- Same group as the one used by regulatory_areas_with_group_values
LEFT JOIN LATERAL (
    SELECT group_id
    FROM public.regulatory_areas_group
    WHERE regulatory_area_id = ra.id
    ORDER BY group_id
    LIMIT 1
) rag ON TRUE
LEFT JOIN public.regulatory_areas grp
  ON grp.id = rag.group_id
JOIN public.regulatory_areas_with_group_values displayed
  ON displayed.id = ra.id
LEFT JOIN theme_final
  ON theme_final.ra_id = ra.id
LEFT JOIN tag_final
  ON tag_final.ra_id = ra.id
INNER JOIN valid_geometries
  ON valid_geometries.id = ra.id
WHERE ra.layer_name IS NOT NULL
  AND ra.area_type = 'ZONE';
