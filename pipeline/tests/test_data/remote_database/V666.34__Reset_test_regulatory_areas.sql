-- Supprimer les données des tables dépendantes
DELETE FROM dashboard_datas;

DELETE FROM themes_regulatory_areas;

DELETE FROM tags_regulatory_areas;

DELETE FROM regulatory_areas_group;

DELETE FROM regulatory_areas;

INSERT INTO
  public.regulatory_areas (
    id,
    creation,
    geom,
    url,
    layer_name,
    facade,
    ref_reg,
    editeur,
    source,
    observation,
    type,
    date,
    date_fin,
    edition_cacem,
    edition_bo,
    resume,
    poly_name,
    plan,
    authorization_periods,
    prohibition_periods,
    location,
    area_type,
    additional_ref_reg,
    row_hash
  )
VALUES
  (
    1,
    '2025-01-01',
     /* creation */
    'MULTIPOLYGON(((0 0,10 0,10 10,0 10,0 0)))',
    'url1',        
    'layer_name1',
    'MED',
    'ref_reg1',
    'editeur1',
    'source1',
    'obs1',
    'type1',
    '2025-01-01',
    /* date */
    '2025-12-31',
    /* date_fin */
    '2025-06-06',
    /* edition_cacem */
    '2025-01-10',
    /* edition_bo */
    'resume1',
    'poly_name1 qui est différent du CACEM',
    'plan1',
    'période d''autorisation1',
    'période de prohibition1',
    'location1',
    'ZONE',
    '[{"id": "55a403ba-3077-40aa-8241-967be5314b8c", "refReg": "Arrêté interpréfectoral du 22 décembre..."}]',
    md5(COALESCE(st_multi (ST_SimplifyPreserveTopology (ST_CurveToLine ('MULTIPOLYGON(((0 0,10 0,10 10,0 10,0 0)))'::geometry), 0.00001))::text, '') || COALESCE('ref_reg1'::text, ''))
  );

INSERT INTO
  public.regulatory_areas (
    id,
    creation,
    geom,
    url,
    layer_name,
    facade,
    ref_reg,
    editeur,
    source,
    observation,
    type,
    date,
    date_fin,
    edition_cacem,
    edition_bo,
    resume,
    poly_name,
    plan,
    authorization_periods,
    prohibition_periods,
    location,
    area_type,
    additional_ref_reg,
    row_hash
  )
VALUES
  (
    2,
    '2025-01-01',
    /* creation */
    'MULTIPOLYGON(((120 -20,135 -20,135 -10,120 -10,120 -20)))',
    'url2',
    'layer_name2',
    'NAMO',
    'ref_reg2',
    'editeur2',
    'source2',
    'obs2',
    'type2',
    '2025-01-12',
    /* date */
    '2026-04-12',
    /* date_fin */
    '2025-01-13',
    /* edition_cacem */
    '2025-07-21',
    /* edition_bo */
    'resume2',
    'poly_name2 qui est différent du CACEM',
    'plan2',
    'période d''autorisation2',
    'période de prohibition2',
    'location2',
    'ZONE',
    null,
    md5(COALESCE(st_multi (ST_SimplifyPreserveTopology (ST_CurveToLine ('MULTIPOLYGON(((120 -20,135 -20,135 -10,120 -10,120 -20)))'::geometry), 0.00001))::text, '') || COALESCE('ref_reg2'::text, ''))
  );


INSERT INTO
  public.regulatory_areas (
    id,
    creation,
    geom,
    url,
    layer_name,
    facade,
    ref_reg,
    editeur,
    source,
    observation,
    type,
    date,
    date_fin,
    edition_cacem,
    edition_bo,
    resume,
    poly_name,
    plan,
    authorization_periods,
    prohibition_periods,
    location,
    area_type,
    additional_ref_reg,
    row_hash
  )
VALUES
  (
    1000000,
    '2025-01-01',
    /* creation */
    'MULTIPOLYGON(((120 -20,135 -20,135 -10,120 -10,120 -20)))',
    'url3',
    'layer_name2',
    'NAMO',
    'ref_reg3',
    'editeur3',
    'source3',
    'obs3',
    'type3',
    '2025-01-13',
    /* date */
    '2026-04-13',
    /* date_fin */
    '2025-01-13',
    /* edition_cacem */
    '2025-07-21',
    /* edition_bo */
    'resume3',
    'poly_name3 qui est différent du CACEM',
    'plan3',
    'période d''autorisation3',
    'période de prohibition3',
    'location2',
    'GROUP',
    null,
    md5(COALESCE(st_multi (ST_SimplifyPreserveTopology (ST_CurveToLine ('MULTIPOLYGON(((120 -20,135 -20,135 -10,120 -10,120 -20)))'::geometry), 0.00001))::text, '') || COALESCE('ref_reg2'::text, ''))
  );

INSERT INTO
  themes_regulatory_areas (regulatory_areas_id, themes_id)
VALUES
  (1, 2), (1, 9), (1000000, 3), (1000000, 9);

INSERT INTO
  tags_regulatory_areas (regulatory_areas_id, tags_id)
VALUES
  (1, 1), (1, 3), (1000000, 2);

-- Zone 2 belongs to group 1000000 and displays all the group values in addition to its own values
INSERT INTO
  regulatory_areas_group (regulatory_area_id, group_id)
VALUES
  (2, 1000000);

UPDATE public.regulatory_areas
SET inherited_fields = '{AUTHORIZATION_PERIODS,PROHIBITION_PERIODS,RESUME,TAGS,THEMES}'
WHERE id = 2;

UPDATE public.regulatory_areas
SET propagated_fields = '{AUTHORIZATION_PERIODS,PROHIBITION_PERIODS,RESUME,TAGS,THEMES}'
WHERE id = 1000000;
