import { RegulatoryArea } from '@features/RegulatoryArea/types'
import * as Yup from 'yup'

export const RegulatoryAreaGroupFormSchema: Yup.Schema<RegulatoryArea.RegulatoryAreaGroupToApi> = Yup.object().shape({
  additionalRefReg: Yup.array().of(
    Yup.object().shape({
      endDate: Yup.string().optional(),
      id: Yup.string().required(),
      refReg: Yup.string().required(),
      startDate: Yup.string().optional()
    })
  ),
  authorizationPeriods: Yup.string().when('propagatedFields', {
    is: (propagatedFields: string[]) => propagatedFields?.includes('AUTHORIZATION_PERIODS'),
    otherwise: schema => schema.optional(),
    then: schema => schema.required()
  }),
  date: Yup.string().required(),
  dateFin: Yup.string().optional(),
  layerName: Yup.string().required(),
  location: Yup.string().required(),
  prohibitionPeriods: Yup.string().when('propagatedFields', {
    is: (propagatedFields: string[]) => propagatedFields?.includes('PROHIBITION_PERIODS'),
    otherwise: schema => schema.optional(),
    then: schema => schema.required()
  }),
  propagatedFields: Yup.array(),
  refReg: Yup.string().required('La référence réglementaire est obligatoire'),
  regulatoryAreaIds: Yup.array().ensure(),
  resume: Yup.string().when('propagatedFields', {
    is: (propagatedFields: string[]) => propagatedFields?.includes('RESUME'),
    otherwise: schema => schema.optional(),
    then: schema => schema.required()
  }),
  tags: Yup.array().when('propagatedFields', {
    is: (propagatedFields: string[]) => propagatedFields?.includes('TAGS'),
    otherwise: schema => schema.optional(),
    then: schema => schema.required('au moins un tag est obligatoire').min(1, 'au moins un tag est obligatoire')
  }),
  themes: Yup.array().when('propagatedFields', {
    is: (propagatedFields: string[]) => propagatedFields?.includes('THEMES'),
    otherwise: schema => schema.optional(),
    then: schema => schema.required('une thématique est obligatoire').min(1, 'une thématique est obligatoire')
  }),
  type: Yup.string().required(),
  url: Yup.string().required("L'url de la zone réglementée est obligatoire")
})
