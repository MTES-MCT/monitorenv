SELECT
    ra.id,
    ra.url,
    ra.layer_name,
    ra.facade,
    ra.creation,
    ra.edition_bo,
    ra.edition_cacem,
    ra.date,
    ra.date_fin,
    ra.type,
    displayed.resume,
    ra.poly_name,
    ra.plan,
    displayed.authorization_periods,
    displayed.prohibition_periods,
    ra.location,
    ra.area_type,
    ra.additional_ref_reg,
    STRING_AGG(DISTINCT t.name, ',' ORDER BY t.name) AS themes,
    STRING_AGG(DISTINCT tag.name, ',' ORDER BY tag.name) AS tags
-- Resume, periods, themes and tags with the values inherited from the group
FROM regulatory_areas ra
JOIN regulatory_areas_with_group_values displayed
       ON displayed.id = ra.id
LEFT JOIN themes_regulatory_areas_with_group_values tra
       ON tra.regulatory_areas_id = ra.id
LEFT JOIN themes t
       ON t.id = tra.themes_id
LEFT JOIN tags_regulatory_areas_with_group_values trt
       ON trt.regulatory_areas_id = ra.id
LEFT JOIN tags tag
       ON tag.id = trt.tags_id
WHERE ra.id IN :ids
GROUP BY ra.id, displayed.resume, displayed.authorization_periods, displayed.prohibition_periods;