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

export type InfractionSchemaOptions = {
  nbTargetMax?: number
}

export const getNewInfractionSchema = ({
  nbTargetMax
}: InfractionSchemaOptions = {}): Yup.ObjectSchema<NewInfraction> =>
  Yup.object()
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
        .min(1, 'Le nombre minimum de cibles est 1')
        .required('Le nombre de cibles est obligatoire')
        .test({
          name: 'nb-target-max',
          test: (value, context) => {
            // nbTargetMax trigger only by InfractionForm to show there is an error, not locking up the whole form
            if (nbTargetMax === undefined) {
              return true
            }

            return (
              value <= nbTargetMax ||
              context.createError({
                message: `Le nombre de cibles excède le nombre de contrôles restants (${nbTargetMax})`
              })
            )
          }
        }),
      observations: Yup.string().optional(),
      offenseReport: Yup.boolean().required(),
      otherAdministrativeReport: Yup.boolean().required(),
      otherAdministrativeReportName: Yup.string().when('otherAdministrativeReport', {
        is: true,
        otherwise: schema => schema.optional(),
        then: schema => schema.trim().required('Requis')
      }),
      otherReport: Yup.boolean().required(),
      otherReportName: Yup.string().when('otherReport', {
        is: true,
        otherwise: schema => schema.optional(),
        then: schema => schema.trim().required('Requis')
      }),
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

export const getCompletionInfractionSchema = (options: InfractionSchemaOptions = {}): Yup.Schema<Infraction> =>
  getNewInfractionSchema(options).shape({
    id: Yup.string().required(),
    infractionType: Yup.mixed<InfractionTypeEnum>()
      .oneOf([InfractionTypeEnum.WITH_REPORT, InfractionTypeEnum.WITHOUT_REPORT])
      .required()
  })

export const getInfractionSchema = (endDateTimeUtc: string | undefined, options: InfractionSchemaOptions) =>
  getIsMissionEnded(endDateTimeUtc) ? getCompletionInfractionSchema(options) : getNewInfractionSchema(options)
