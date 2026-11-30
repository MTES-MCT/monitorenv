import { getDisplayedValues } from '@features/RegulatoryArea/propagatedValues'
import * as Yup from 'yup'

import type { RegulatoryArea } from '@features/RegulatoryArea/types'

export const REQUIRED_FIELD = 'Ce champ est obligatoire'

export const RegulatoryAreaFormSchema: Yup.Schema<
  Omit<
    RegulatoryArea.RegulatoryAreaFromAPI | RegulatoryArea.NewRegulatoryArea,
    'hasGeomChangedRecently' | 'isNew' | 'isUpdatedRecently' | 'extent'
  >
> = Yup.object().shape({
  additionalRefReg: Yup.array().of(
    Yup.object().shape({
      endDate: Yup.string().optional(),
      id: Yup.string().required(),
      refReg: Yup.string().required(),
      startDate: Yup.string().optional()
    })
  ),
  authorizationPeriods: Yup.string().test(
    'required-if-no-resume',
    'Renseignez une période ou un résumé',
    (_, context) => hasResumeOrPeriod(context.parent)
  ),
  creation: Yup.string().optional(),
  date: Yup.string().optional(),
  dateFin: Yup.string().optional(),
  editeur: Yup.string().optional(),
  editionBo: Yup.string().optional(),
  editionCacem: Yup.string().optional(),
  facade: Yup.string().required(),
  geom: Yup.object()
    .shape({
      coordinates: Yup.array().required('Les coordonnées sont obligatoires'),
      type: Yup.string().oneOf(['MultiPolygon']).required('La géométrie est obligatoire')
    })
    .required('La géométrie est obligatoire'),
  id: Yup.number().required(),
  layerName: Yup.string().required('Le nom de la zone réglementée est obligatoire'),
  observations: Yup.string().optional(),
  plan: Yup.string().required(),
  polyName: Yup.string().required('Le nom de la zone réglementée est obligatoire'),
  prohibitionPeriods: Yup.string().test('required-if-no-resume', 'Renseignez une période ou un résumé', (_, context) =>
    hasResumeOrPeriod(context.parent)
  ),
  refReg: Yup.string().optional(),
  resume: Yup.string().test('required-if-no-periods', 'Renseignez au une période ou un résumé', (_, context) =>
    hasResumeOrPeriod(context.parent)
  ),
  source: Yup.string().optional(),
  tags: Yup.array().ensure(),
  // The themes of the group can be displayed in addition to the own themes
  themes: Yup.array().test(
    'required-with-group-themes',
    'une thématique est obligatoire',
    (_, context) => (getDisplayedValues(context.parent).themes ?? []).length > 0
  ),
  type: Yup.string().optional(),
  url: Yup.string().optional()
})

/** The values of the group displayed by the regulatory area are taken into account */
function hasResumeOrPeriod(values: RegulatoryArea.RegulatoryAreaFormValues) {
  const { authorizationPeriods, prohibitionPeriods, resume } = getDisplayedValues(values)

  return !!(prohibitionPeriods || authorizationPeriods || resume)
}
