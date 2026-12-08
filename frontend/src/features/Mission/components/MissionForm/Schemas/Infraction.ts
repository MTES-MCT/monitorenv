import { getIsMissionEnded } from '@features/Mission/utils'
import { VesselTypeEnum } from 'domain/entities/vesselType'
import * as Yup from 'yup'

import { type Infraction, InfractionTypeEnum, type NewInfraction } from '../../../../../domain/entities/missions'

const PROCEDURE_FIELDS = [
  'administrativeReport',
  'administrativeBreachReport',
  'otherAdministrativeReport',
  'offenseReport',
  'otherReport'
] as const

export const NewInfractionSchema: Yup.ObjectSchema<NewInfraction> = Yup.object()
  .shape({
    administrativeBreachReport: Yup.boolean().required(),
    administrativeReport: Yup.boolean().required(),
    administrativeSanction: Yup.boolean().required(),
    alternativeToProsecution: Yup.boolean().required(),
    companyName: Yup.string().optional(),
    controlledPersonIdentity: Yup.string().optional(),
    fixedFine: Yup.boolean().required(),
    formalNotice: Yup.boolean().required(),
    id: Yup.string().required(),
    imo: Yup.string().optional(),
    infractionType: Yup.mixed<InfractionTypeEnum>().oneOf(Object.values(InfractionTypeEnum)).required(),
    judgment: Yup.boolean().required(),
    mmsi: Yup.string().optional(),
    natinf: Yup.array()
      .of(Yup.string().ensure())
      .when('infractionType', {
        is: InfractionTypeEnum.WAITING,
        otherwise: schema => schema.compact().min(1),
        then: schema => schema.compact().min(0)
      })
      .ensure(),
    nbTarget: Yup.number()
      .min(1, 'le nombre minimum de cible est 1')
      .required('Le nombre de cibles est obligatoire')
      .test({
        message: 'Le nombre de cibles excède le nombre total de contrôles',
        test: (value, context) => {
          const currentInfractionId = (context.parent as Infraction).id
          if (value) {
            const currentEnvActionControl = context.from?.[1]
            if (currentEnvActionControl) {
              const { actionNumberOfControls, infractions } = currentEnvActionControl.value
              if (!actionNumberOfControls) {
                return false
              }

              const unselectedInfractionNumber = infractions
                .filter(infraction => infraction.id !== currentInfractionId)
                .reduce((sumNbTarget, infraction) => sumNbTarget + infraction.nbTarget, 0)
              const nbTargetMax = actionNumberOfControls - unselectedInfractionNumber

              return value <= nbTargetMax
            }
          }

          return true
        }
      }),
    observations: Yup.string().optional(),
    offenseReport: Yup.boolean().required(),
    otherAdministrativeReport: Yup.boolean().required(),
    otherReport: Yup.boolean().required(),
    registrationNumber: Yup.string().optional(),
    regularization: Yup.boolean().required(),
    seizedItem: Yup.string().optional(),
    seizure: Yup.boolean().required(),
    vesselBatchId: Yup.number().optional(),
    vesselFlag: Yup.string().optional(),
    vesselName: Yup.string().optional(),
    vesselRowNumber: Yup.number().optional(),
    vesselShipId: Yup.number().optional(),
    vesselSize: Yup.number().optional(),
    vesselType: Yup.string<VesselTypeEnum>().optional()
  })
  .test({
    name: 'at-least-one-procedure',
    test: (infraction, context) => {
      if (infraction.infractionType !== InfractionTypeEnum.WITH_REPORT) {
        return true
      }

      if (PROCEDURE_FIELDS.some(field => infraction[field])) {
        return true
      }

      const prefix = context.path ? `${context.path}.` : ''

      return new Yup.ValidationError(
        PROCEDURE_FIELDS.map(
          field =>
            new Yup.ValidationError(
              'Veuillez cocher au moins une case de procédure',
              infraction[field],
              `${prefix}${field}`,
              'at-least-one-procedure'
            )
        )
      )
    }
  })

export const CompletionInfractionSchema: Yup.Schema<Infraction> = NewInfractionSchema.shape({
  id: Yup.string().required(),
  infractionType: Yup.mixed<InfractionTypeEnum>()
    .oneOf([InfractionTypeEnum.WITH_REPORT, InfractionTypeEnum.WITHOUT_REPORT])
    .required()
})

export const InfractionSchema = Yup.lazy((endDateTimeUtc: string | undefined) => {
  const isMissionEnded = getIsMissionEnded(endDateTimeUtc)

  if (isMissionEnded) {
    return CompletionInfractionSchema
  }

  return NewInfractionSchema
})
