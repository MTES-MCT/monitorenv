UPDATE env_actions
SET value = jsonb_set(
        value,
        '{infractions}',
        (SELECT jsonb_agg(
                        (e - 'administrativeResponse') || jsonb_build_object(
                                'infractionType',
                                CASE
                                    WHEN e ->> 'infractionType' = 'WITHOUT_REPORT' AND e ->> 'formalNotice' = 'YES'
                                        THEN 'WITH_REPORT'
                                    WHEN e ->> 'infractionType' = 'WITHOUT_REPORT' AND e ->> 'formalNotice' = 'PENDING'
                                        THEN 'WAITING'
                                    ELSE e ->> 'infractionType'
                                    END,
                                'formalNotice',
                                COALESCE(
                                        e ->> 'formalNotice' = 'YES' AND e ->> 'infractionType' <> 'WAITING',
                                        false),
                                'offenseReport', COALESCE(e ->> 'infractionType' = 'WITH_REPORT', false),
                                'seizure', COALESCE(e ->> 'seizure' = 'YES', false),
                                'seizedItem', NULL,
                                'administrativeSanction',
                                COALESCE(e ->> 'administrativeResponse' = 'SANCTION', false),
                                'regularization',
                                COALESCE(e ->> 'administrativeResponse' = 'REGULARIZATION', false),
                                'administrativeReport', false,
                                'administrativeBreachReport', COALESCE(e ->> 'formalNotice' = 'YES', false),
                                'otherAdministrativeReport', false,
                                'otherAdministrativeReportName', NULL,
                                'otherReport', false,
                                'otherReportName', NULL,
                                'fixedFine', false,
                                'judgment', false,
                                'alternativeToProsecution', false
                                                          )
                )
         FROM jsonb_array_elements(value -> 'infractions') AS e)
            )
WHERE jsonb_typeof(value -> 'infractions') = 'array'
  AND jsonb_array_length(value -> 'infractions') > 0
  AND EXISTS (SELECT 1
              FROM jsonb_array_elements(value -> 'infractions') e
              WHERE e ? 'administrativeResponse');