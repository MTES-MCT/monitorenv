/* eslint-disable @typescript-eslint/dot-notation */
import { isEqual } from 'lodash'
import { useEffect, useMemo, useState } from 'react'

import type { RegulatoryArea } from '../types'

export type RegulatoryAreaGroupFields = 'THEMES' | 'TAGS' | 'RESUME' | 'AUTHORIZATION_PERIODS' | 'PROHIBITION_PERIODS'
/** applyToExistingAreas: answer to "should the group value be added to the current regulatory areas of the group?" */
export type PropagationOption = { applyToExistingAreas?: boolean; enabled: boolean }
export type Propagation = Partial<Record<RegulatoryAreaGroupFields, PropagationOption>>

export const PROPAGATED_FIELD_TO_FORM_KEY: Record<
  RegulatoryAreaGroupFields,
  keyof RegulatoryArea.RegulatoryAreaGroupToApi
> = {
  AUTHORIZATION_PERIODS: 'authorizationPeriods',
  PROHIBITION_PERIODS: 'prohibitionPeriods',
  RESUME: 'resume',
  TAGS: 'tags',
  THEMES: 'themes'
}

const toPropagation = (propagatedFields: RegulatoryAreaGroupFields[] = []): Propagation =>
  Object.fromEntries(propagatedFields.map(field => [field, { enabled: true }]))

const getEnabledFields = (propagation: Propagation) =>
  (Object.keys(propagation) as RegulatoryAreaGroupFields[]).filter(field => propagation[field]?.enabled)

export function usePropagation(
  regulatoryAreas: RegulatoryArea.RegulatoryAreaFromAPI[],
  savedPropagatedFields?: RegulatoryAreaGroupFields[]
) {
  const [propagation, setPropagation] = useState<Propagation>(() => toPropagation(savedPropagatedFields))
  /** Fields checked by the user since the group was loaded: the only ones for which the question is asked */
  const [checkedFields, setCheckedFields] = useState<RegulatoryAreaGroupFields[]>([])

  // Reset when the group is (re)loaded, e.g. after a save
  useEffect(() => {
    setPropagation(toPropagation(savedPropagatedFields))
    setCheckedFields([])
  }, [savedPropagatedFields])

  const enabledFields = useMemo(() => getEnabledFields(propagation), [propagation])

  const toggle = (field: RegulatoryAreaGroupFields, enabled: boolean) => {
    // Resetting the answer asks the question again each time the field is checked
    setPropagation(p => ({ ...p, [field]: { applyToExistingAreas: undefined, enabled } }))
    setCheckedFields(previous => {
      const otherFields = previous.filter(checkedField => checkedField !== field)

      return enabled ? [...otherFields, field] : otherFields
    })
  }

  const setApplyToExistingAreas = (field: RegulatoryAreaGroupFields, applyToExistingAreas: boolean) =>
    setPropagation(p => ({ ...p, [field]: { applyToExistingAreas, enabled: p[field]?.enabled ?? false } }))

  /** The question is asked as soon as the field is checked, when the group has regulatory areas */
  const needsAnswer = (field: RegulatoryAreaGroupFields) =>
    regulatoryAreas.length > 0 && checkedFields.includes(field) && !!propagation[field]?.enabled

  const isValid = enabledFields.every(
    field => !needsAnswer(field) || propagation[field]?.applyToExistingAreas !== undefined
  )

  const isDirty =
    !isEqual(enabledFields, getEnabledFields(toPropagation(savedPropagatedFields))) ||
    enabledFields.some(field => needsAnswer(field) && propagation[field]?.applyToExistingAreas !== undefined)

  /** Regulatory areas of the group having their own value for the field (without the group value) */
  const getRegulatoryAreasWithValue = (field: RegulatoryAreaGroupFields) =>
    regulatoryAreas.filter(regulatoryArea => hasValue(regulatoryArea, field))

  return {
    getRegulatoryAreasWithValue,
    isDirty,
    isValid,
    needsAnswer,
    propagation,
    setApplyToExistingAreas,
    toggle
  }
}

const hasValue = (regulatoryArea: RegulatoryArea.RegulatoryAreaFromAPI, field: RegulatoryAreaGroupFields) => {
  const ownValues = regulatoryArea.ownValues ?? {}

  switch (field) {
    case 'THEMES':
      return (ownValues.themes ?? []).length > 0
    case 'TAGS':
      return (ownValues.tags ?? []).length > 0
    case 'RESUME':
      return !!ownValues.resume?.trim()
    case 'AUTHORIZATION_PERIODS':
      return !!ownValues.authorizationPeriods?.trim()
    case 'PROHIBITION_PERIODS':
      return !!ownValues.prohibitionPeriods?.trim()
    default:
      return false
  }
}

export const getChangedPropagatedFields = (
  values: RegulatoryArea.RegulatoryAreaGroupToApi,
  initialValues: RegulatoryArea.RegulatoryAreaGroupToApi
): RegulatoryAreaGroupFields[] =>
  (Object.keys(PROPAGATED_FIELD_TO_FORM_KEY) as RegulatoryAreaGroupFields[]).filter(
    field => !isEqual(values[PROPAGATED_FIELD_TO_FORM_KEY[field]], initialValues[PROPAGATED_FIELD_TO_FORM_KEY[field]])
  )
