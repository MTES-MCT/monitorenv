import { customDayjs, THEME } from '@mtes-mct/monitor-ui'

import type { LegacyControlUnit, LegacyControlUnitForm } from './legacyControlUnit'
import type { MissionTagFromAPI } from './missionTags'
import type { DetachedReportingForTimeline, Reporting, ReportingForTimeline } from './reporting'
import type { TagFromAPI } from './tags'
import type { TargetTypeEnum } from './targetType'
import type { ThemeFromAPI } from './themes'
import type { FishMissionAction } from '@features/Mission/fishActions.types'
import type { RapportNavMissionAction } from '@features/Mission/rapportNavActions.types'
import type { GeoJSON } from 'domain/types/GeoJSON'

export const CIRCULAR_ZONE_RADIUS = 2000

export enum ActionTypeEnum {
  CONTROL = 'CONTROL',
  DETACHED_REPORTING = 'DETACHED_REPORTING',
  NOTE = 'NOTE',
  REPORTING = 'REPORTING',
  SURVEILLANCE = 'SURVEILLANCE'
}

export const actionTypeLabels = {
  CONTROL: {
    code: 'CONTROL',
    libelle: 'Contrôle'
  },
  NOTE: {
    code: 'NOTE',
    libelle: 'Note'
  },
  SURVEILLANCE: {
    code: 'SURVEILLANCE',
    libelle: 'Surveillance'
  }
}

export enum MissionTypeEnum {
  AIR = 'AIR',
  LAND = 'LAND',
  SEA = 'SEA'
}

export const missionTypeEnum = {
  SEA: {
    code: 'SEA',
    libelle: 'Mer'
  },
  // eslint-disable-next-line sort-keys-fix/sort-keys-fix
  LAND: {
    code: 'LAND',
    libelle: 'Terre'
  },
  // eslint-disable-next-line sort-keys-fix/sort-keys-fix
  AIR: {
    code: 'AIR',
    libelle: 'Air'
  }
}

export enum CompletionStatus {
  COMPLETED = 'COMPLETED',
  TO_COMPLETE = 'TO_COMPLETE'
}

export enum FrontCompletionStatus {
  COMPLETED = 'COMPLETED',
  TO_COMPLETE = 'TO_COMPLETE',
  TO_COMPLETE_MISSION_ENDED = 'TO_COMPLETE_MISSION_ENDED',
  UP_TO_DATE = 'UP_TO_DATE'
}

export enum FrontCompletionStatusLabel {
  COMPLETED = 'Complétées',
  TO_COMPLETE = 'À compléter',
  UP_TO_DATE = 'À jour'
}

export enum MissionTypeLabel {
  AIR = 'Air',
  LAND = 'Terre',
  SEA = 'Mer'
}

export enum InfractionTypeEnum {
  WAITING = 'WAITING',
  WITHOUT_REPORT = 'WITHOUT_REPORT',
  WITH_REPORT = 'WITH_REPORT'
}

export const hasMissionOrderLabels = {
  YES: {
    label: 'Oui',
    value: true
  },
  // eslint-disable-next-line sort-keys-fix/sort-keys-fix
  NO: {
    label: 'Non',
    value: false
  }
}

export enum MissionStatusEnum {
  ENDED = 'ENDED',
  PENDING = 'PENDING',
  UPCOMING = 'UPCOMING'
}

export enum MissionStatusLabel {
  /* eslint-disable typescript-sort-keys/string-enum */
  UPCOMING = 'À venir',
  PENDING = 'En cours',
  ENDED = 'Terminée'
  /* eslint-disable typescript-sort-keys/string-enum */
}

export const missionStatusLabels = {
  ENDED: {
    code: 'ENDED',
    color: THEME.color.gunMetal,
    libelle: 'Terminée'
  },
  PENDING: {
    code: 'PENDING',
    color: THEME.color.blueGray,
    libelle: 'En cours'
  },
  UPCOMING: {
    code: 'UPCOMING',
    color: THEME.color.mayaBlue,
    libelle: 'À venir'
  }
}

export enum MissionSourceEnum {
  MONITORENV = 'MONITORENV',
  MONITORFISH = 'MONITORFISH',
  POSEIDON_CACEM = 'POSEIDON_CACEM',
  POSEIDON_CNSP = 'POSEIDON_CNSP',
  RAPPORT_NAV = 'RAPPORT_NAV'
}

export const missionSourceEnum = {
  MONITORENV: {
    label: 'le CACEM',
    value: 'MONITORENV'
  },
  MONITORFISH: {
    label: 'le CNSP',
    value: 'MONITORFISH'
  },
  RAPPORT_NAV: {
    label: 'les ULAM',
    value: 'RAPPORT_NAV'
  }
}

export type ResourceUnit = {
  administration: string
}

export enum ActionSource {
  MONITORENV = 'MONITORENV',
  MONITORFISH = 'MONITORFISH'
}

// Mission from API
export type Mission<EnvAction = EnvActionControl | EnvActionSurveillance | EnvActionNote> = {
  attachedReportingIds: number[]
  attachedReportings: Reporting[]
  completedBy: string | undefined
  controlUnits: LegacyControlUnit[]
  createdAtUtc?: string | undefined
  detachedReportingIds: number[]
  detachedReportings?: []
  endDateTimeUtc: string
  envActions: EnvAction[]
  facade: string
  fishActions: FishMissionAction.MissionAction[]
  geom?: GeoJSON.MultiPolygon
  hasMissionOrder?: boolean
  hasRapportNavActions: RapportNavMissionAction.MissionAction
  id: number
  isGeometryComputedFromControls: boolean
  isNoteworthy?: boolean
  isUnderJdp?: boolean
  missionSource: MissionSourceEnum
  missionTags?: MissionTagFromAPI[]
  missionTypes: MissionTypeEnum[]
  observationsCacem?: string
  observationsCnsp?: string
  openBy?: string
  startDateTimeUtc: string
  updatedAtUtc?: string | undefined
}

export type NewMission = Omit<Mission<NewEnvAction>, 'controlUnits' | 'facade' | 'id'> & {
  controlUnits: Array<Omit<LegacyControlUnitForm, 'administrationId' | 'id'>>
  id: string
}
// Mission for API
export type MissionData = Omit<Partial<Mission<EnvAction>>, 'attachedReportings'>

export type EnvAction = EnvActionControl | EnvActionSurveillance | EnvActionNote
export type NewEnvAction = NewEnvActionControl | EnvActionSurveillance | EnvActionNote

export type EnvActionCommonProperties = {
  actionStartDateTimeUtc?: string
  id: string
}

export type NewEnvActionControl = EnvActionCommonProperties & {
  actionEndDateTimeUtc?: string
  actionNumberOfControls?: number
  actionTargetType?: TargetTypeEnum
  actionType: ActionTypeEnum.CONTROL
  completedBy?: string
  completion: CompletionStatus
  geom?: GeoJSON.MultiPolygon | GeoJSON.MultiPoint
  infractions: Infraction[] | NewInfraction[]
  isAdministrativeControl?: boolean
  isComplianceWithWaterRegulationsControl?: boolean
  isSafetyEquipmentAndStandardsComplianceControl?: boolean
  isSeafarersControl?: boolean
  observations?: string
  openBy: string
  reportingIds: number[]
  tags?: TagFromAPI[]
  themes?: ThemeFromAPI[]
  vehicleType?: string
}
export type EnvActionControl = NewEnvActionControl & {
  actionTargetType: TargetTypeEnum
}

export type EnvActionSurveillance = EnvActionCommonProperties & {
  actionEndDateTimeUtc?: string
  actionType: ActionTypeEnum.SURVEILLANCE
  awareness?: Awareness
  completedBy?: string
  completion: CompletionStatus
  durationMatchesMission?: boolean
  geom?: GeoJSON.MultiPolygon
  observations?: string
  openBy: string
  reportingIds: number[]
  tags?: TagFromAPI[]
  themes?: ThemeFromAPI[]
}

export type Awareness = {
  details?: {
    nbPerson: number
    themeId: number
  }[]
  isRisingAwareness?: boolean
}

export type ControlOrSurveillance = EnvActionControl | NewEnvActionControl | EnvActionSurveillance

export type EnvActionNote = EnvActionCommonProperties & {
  actionType: ActionTypeEnum.NOTE
  observations?: string
}

export type EnvActionControlWithInfractions = {
  actionStartDateTimeUtc?: string
  actionType: ActionTypeEnum.CONTROL
  controlUnits: string[]
  id: string
  infractions: Infraction[]
  missionId: number
  themes: string[]
}

export type NewInfraction = {
  administrativeBreachReport: boolean
  administrativeReport: boolean
  administrativeSanction: boolean
  alternativeToProsecution: boolean
  companyName?: string
  controlledPersonIdentity?: string
  fixedFine: boolean
  formalNotice: boolean
  id: string
  imo?: string
  infractionType?: InfractionTypeEnum
  judgment: boolean
  mmsi?: string
  natinf?: string[]
  nbTarget: number
  observations?: string
  offenseReport: boolean
  otherAdministrativeReport: boolean
  otherAdministrativeReportName?: string
  otherReport: boolean
  otherReportName?: string
  registrationNumber?: string
  regularization: boolean
  seizedItem?: string
  seizure: boolean
  vesselBatchId?: number
  vesselFlag?: string
  vesselName?: string
  vesselRowNumber?: number
  vesselShipId?: number
  vesselSize?: number
  vesselType?: string
}
export type Infraction = NewInfraction & {
  infractionType: InfractionTypeEnum
}

export type EnvActionForTimeline = EnvAction & {
  actionSource: ActionSource
  formattedReportingId: string
  formattedReportingIds: string[]
  timelineDate?: string
}

export type ActionsTypeForTimeLine =
  ReportingForTimeline | DetachedReportingForTimeline | EnvActionForTimeline | FishMissionAction.FishActionForTimeline

export const getMissionStatus = ({
  endDateTimeUtc,
  startDateTimeUtc
}: {
  endDateTimeUtc?: string
  startDateTimeUtc?: string
}) => {
  if (!startDateTimeUtc) {
    return 'ERROR'
  }

  const now = customDayjs()

  if (customDayjs(startDateTimeUtc).isAfter(now)) {
    return MissionStatusEnum.UPCOMING
  }

  if (endDateTimeUtc && customDayjs(endDateTimeUtc).isBefore(now)) {
    return MissionStatusEnum.ENDED
  }

  return MissionStatusEnum.PENDING
}
