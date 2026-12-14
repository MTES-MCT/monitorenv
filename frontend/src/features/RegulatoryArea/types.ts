import type { Propagation, RegulatoryAreaGroupFields } from './hooks/usePropagation'
import type { TagFromAPI } from 'domain/entities/tags'
import type { ThemeFromAPI } from 'domain/entities/themes'
import type { GeoJSON } from 'domain/types/GeoJSON'

export namespace RegulatoryArea {
  /** Values of the fields that a regulatory area can inherit from its group */
  export type PropagatedValues = {
    authorizationPeriods?: string
    prohibitionPeriods?: string
    resume?: string
    tags?: TagFromAPI[]
    themes?: ThemeFromAPI[]
  }

  /**
   * The resume, periods, themes and tags are the displayed values: for the `inheritedFields`, the value of the group
   * is added to the own value of the regulatory area. The own values are in `ownValues`.
   */
  export type RegulatoryAreaFromAPI = {
    additionalRefReg?: AdditionalRegulatoryText[]
    authorizationPeriods?: string
    creation?: string
    date?: string
    dateFin?: string
    editeur?: string
    editionBo?: string
    editionCacem?: string
    extent: number[]
    facade: string
    geom?: GeoJSON.MultiPolygon
    hasGeomChangedRecently: boolean
    id: number
    inheritedFields?: RegulatoryAreaGroupFields[]
    isNew: boolean
    isUpdatedRecently: boolean
    layerName: string
    location?: string
    observations?: string
    ownValues?: PropagatedValues
    plan: string
    polyName: string
    prohibitionPeriods?: string
    refReg?: string
    resume?: string
    scale?: Scale
    source?: string
    tags?: TagFromAPI[]
    themes?: ThemeFromAPI[]
    type?: string
    url?: string
  }

  /**
   * Values of the regulatory area form: the resume, periods, themes and tags are the own values of the regulatory area.
   */
  export type RegulatoryAreaFormValues = (RegulatoryAreaFromAPI | NewRegulatoryArea) & {
    /** Fields unchecked by the user in the form: their group value became editable, and is added to the own value on save */
    detachedFields?: RegulatoryAreaGroupFields[]
    /** Values of the group. For the `detachedFields`, the value edited by the user. */
    groupValues?: PropagatedValues
  }

  export type NewRegulatoryArea = RegulatoryArea.RegulatoryAreaFromAPI & {
    facade?: string
    geom?: GeoJSON.MultiPolygon
    id?: number
    layerName?: string
    plan?: string
    polyName?: string
  }

  export type RegulatoryAreaToComplete = {
    geom: GeoJSON.MultiPolygon
    id: number
    refReg: string
  }

  export type RegulatoryAreaByIdsForApi = {
    axis?: string
    ids: number[]
  }

  export type AdditionalRegulatoryText = {
    endDate?: string
    id: string
    refReg?: string
    startDate?: string
  }

  export type RegulatoryAreasFromAPI = {
    regulatoryAreasByLayer: RegulatoryAreaGroup[]
    totalCount: number
  }

  export type RegulatoryAreaGroup = {
    group: RegulatoryAreaGroupFromApi
    regulatoryAreas: RegulatoryAreaFromAPI[]
  }

  export type RegulatoryAreaTilesProperties = {
    id: number
    isFilled: boolean
    layerName: string
    location: string
    plan: string
    polyName: string
    resume?: string
    scale?: Scale
    tags?: string
  }

  export type RegulatoryAreaGroupFromApi = Omit<RegulatoryAreaFromAPI, 'inheritedFields'> & {
    propagatedFields?: RegulatoryAreaGroupFields[]
  }

  export type RegulatoryAreaGroupToApi = {
    additionalRefReg?: AdditionalRegulatoryText[]
    authorizationPeriods?: string
    date?: string
    dateFin?: string
    facade?: string
    geom?: GeoJSON.MultiPolygon
    id?: number
    layerName?: string
    location?: string
    prohibitionPeriods?: string
    propagatedFields?: RegulatoryAreaGroupFields[]
    propagation?: Propagation
    refReg?: string
    regulatoryAreaIds?: number[]
    resume?: string
    tags?: TagFromAPI[]
    themes?: ThemeFromAPI[]
    type?: string
    url?: string
  }

  export type RegulatoryAreaGroupWithTotal = {
    group: RegulatoryAreaGroupFromApi
    total: number
  }

  export enum RegulatoryAreaControlPlan {
    PIRC = 'PIRC',
    PSCEM = 'PSCEM'
  }

  export enum RegulatoryAreaType {
    AGREEMENT = 'Convention',
    BROCHURE = 'Plaquette',
    BULLETIN = 'Circulaire',
    DECISION = 'Décision',
    DECLARATION_FILE = 'Dossier de déclaration',
    DECLARATION_RECEIPT = 'Récépissé de déclaration',
    DECREE = 'Décret',
    DELIBERATION = 'Délibération',
    DIRECTIVE = 'Directive',
    DIRECTOR_ORDER = 'Arrêté du directeur',
    INTER_PREFECTORAL_ORDER = 'Arrêté inter-préfectoral',
    MARITIME_PREFECT_LETTER = 'Lettre du Préfet maritime',
    MINISTERIAL_ORDER = 'Arrêté ministériel',
    MUNICIPAL_ORDER = 'Arrêté municipal',
    MUNICIPAL_REGULATION = 'Règlement de commune',
    ORDER = 'Arrêté',
    ORDINANCE = 'Ordonnance',
    PENDING = 'En attente',
    PREFECTORAL_ORDER = 'Arrêté préfectoral',
    RECEIPT_OF_DEPOSIT = 'Récépissé de dépôt',
    REGIONAL_PREFECT_ORDER = 'Arrêté du préfet de région',
    REGULATION = 'Règlement'
  }

  export const RegulatoryAreaTypeLabel = {
    [RegulatoryAreaType.AGREEMENT]: 'Convention',
    [RegulatoryAreaType.BROCHURE]: 'Plaquette',
    [RegulatoryAreaType.BULLETIN]: 'Circulaire',
    [RegulatoryAreaType.DECISION]: 'Décision',
    [RegulatoryAreaType.DECLARATION_FILE]: 'Dossier de déclaration',
    [RegulatoryAreaType.DECLARATION_RECEIPT]: 'Récépissé de déclaration',
    [RegulatoryAreaType.DECREE]: 'Décret',
    [RegulatoryAreaType.DELIBERATION]: 'Délibération',
    [RegulatoryAreaType.DIRECTIVE]: 'Directive',
    [RegulatoryAreaType.DIRECTOR_ORDER]: 'Arrêté du directeur',
    [RegulatoryAreaType.INTER_PREFECTORAL_ORDER]: 'Arrêté inter-préfectoral',
    [RegulatoryAreaType.MARITIME_PREFECT_LETTER]: 'Lettre du Préfet maritime',
    [RegulatoryAreaType.MINISTERIAL_ORDER]: 'Arrêté ministériel',
    [RegulatoryAreaType.MUNICIPAL_ORDER]: 'Arrêté municipal',
    [RegulatoryAreaType.MUNICIPAL_REGULATION]: 'Règlement de commune',
    [RegulatoryAreaType.ORDER]: 'Arrêté',
    [RegulatoryAreaType.ORDINANCE]: 'Ordonnance',
    [RegulatoryAreaType.PENDING]: 'En attente',
    [RegulatoryAreaType.PREFECTORAL_ORDER]: 'Arrêté préfectoral',
    [RegulatoryAreaType.RECEIPT_OF_DEPOSIT]: 'Récépissé de dépôt',
    [RegulatoryAreaType.REGIONAL_PREFECT_ORDER]: 'Arrêté du préfet de région',
    [RegulatoryAreaType.REGULATION]: 'Règlement'
  } as const

  export const DATA_FROM_GROUP: { label: string; value: RegulatoryAreaGroupFields }[] = [
    {
      label: 'Thématiques et sous-thématiques',
      value: 'THEMES'
    },
    {
      label: 'Tags et sous-tags',
      value: 'TAGS'
    },
    {
      label: 'Résumé',
      value: 'RESUME'
    },
    {
      label: "Période d'autorisation",
      value: 'AUTHORIZATION_PERIODS'
    },
    {
      label: "Période d'interdiction",
      value: 'PROHIBITION_PERIODS'
    }
  ]

  export enum Scale {
    CUSTOM = 'CUSTOM',
    NATIONAL = 'NATIONAL',
    PARC_AND_RESERVE = 'PARC_AND_RESERVE',
    REGIONAL = 'REGIONAL'
  }

  export enum ScaleLabel {
    CUSTOM = 'Reg. tracé spécifique',
    NATIONAL = 'Reg. internationale et nationale',
    PARC_AND_RESERVE = 'Reg. réserve naturelle et parc',
    REGIONAL = 'Reg. régionale, façade et bassin'
  }
}
