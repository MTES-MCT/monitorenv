import type { RegulatoryAreaGroupFields } from './hooks/usePropagation'
import type { RegulatoryArea } from './types'
import type { TagFromAPI } from 'domain/entities/tags'
import type { ThemeFromAPI } from 'domain/entities/themes'

/**
 * Rules to display the group value in addition to the own value of a regulatory area.
 * Same rules as `PropagatedFieldEnum` in the backend.
 */

export const TEXTS_SEPARATOR = '\n\n'

export const PROPAGATED_FIELD_TO_VALUE_KEY: Record<RegulatoryAreaGroupFields, keyof RegulatoryArea.PropagatedValues> = {
  AUTHORIZATION_PERIODS: 'authorizationPeriods',
  PROHIBITION_PERIODS: 'prohibitionPeriods',
  RESUME: 'resume',
  TAGS: 'tags',
  THEMES: 'themes'
}

/** The group text, then the own text, separated by a blank line. Blank texts are ignored. */
export const concatTexts = (groupText: string | undefined, ownText: string | undefined): string | undefined =>
  [groupText, ownText].filter(text => !!text?.trim()).join(TEXTS_SEPARATOR) || undefined

export const mergeThemes = (groupThemes: ThemeFromAPI[] = [], ownThemes: ThemeFromAPI[] = []): ThemeFromAPI[] =>
  mergeWithChildren(groupThemes, ownThemes, 'subThemes')

export const mergeTags = (groupTags: TagFromAPI[] = [], ownTags: TagFromAPI[] = []): TagFromAPI[] =>
  mergeWithChildren(groupTags, ownTags, 'subTags')

function mergeWithChildren<Key extends string, Item extends { id: number } & Record<Key, { id: number }[]>>(
  groupItems: Item[],
  ownItems: Item[],
  childrenKey: Key
): Item[] {
  const itemsById = new Map<number, Item>()
  ;[...groupItems, ...ownItems].forEach(item => {
    const existing = itemsById.get(item.id)
    if (!existing) {
      itemsById.set(item.id, item)

      return
    }

    const children = [...existing[childrenKey], ...item[childrenKey]].filter(
      (child, index, all) => all.findIndex(({ id }) => id === child.id) === index
    )
    itemsById.set(item.id, { ...existing, [childrenKey]: children })
  })

  return [...itemsById.values()]
}

/** Returns the own values with the group value added for the given field */
export function combine(
  field: RegulatoryAreaGroupFields,
  groupValues: RegulatoryArea.PropagatedValues,
  ownValues: RegulatoryArea.PropagatedValues
): RegulatoryArea.PropagatedValues {
  switch (field) {
    case 'THEMES':
      return { ...ownValues, themes: mergeThemes(groupValues.themes, ownValues.themes) }
    case 'TAGS':
      return { ...ownValues, tags: mergeTags(groupValues.tags, ownValues.tags) }
    default: {
      const key = PROPAGATED_FIELD_TO_VALUE_KEY[field] as 'resume' | 'authorizationPeriods' | 'prohibitionPeriods'

      return { ...ownValues, [key]: concatTexts(groupValues[key], ownValues[key]) }
    }
  }
}

export const toPropagatedValues = (
  regulatoryArea: RegulatoryArea.PropagatedValues | undefined
): RegulatoryArea.PropagatedValues => ({
  authorizationPeriods: regulatoryArea?.authorizationPeriods,
  prohibitionPeriods: regulatoryArea?.prohibitionPeriods,
  resume: regulatoryArea?.resume,
  tags: regulatoryArea?.tags ?? [],
  themes: regulatoryArea?.themes ?? []
})

/** Whether the group value of the field is displayed in the regulatory area form (read-only or editable) */
export const isGroupValueDisplayed = (
  values: RegulatoryArea.RegulatoryAreaFormValues,
  field: RegulatoryAreaGroupFields
) => !!values.inheritedFields?.includes(field) || !!values.detachedFields?.includes(field)

/** Values displayed by the regulatory area once saved: the own values, with the group value of the displayed fields */
export function getDisplayedValues(values: RegulatoryArea.RegulatoryAreaFormValues): RegulatoryArea.PropagatedValues {
  const fields = Object.keys(PROPAGATED_FIELD_TO_VALUE_KEY) as RegulatoryAreaGroupFields[]

  return fields
    .filter(field => isGroupValueDisplayed(values, field))
    .reduce(
      (displayedValues, field) => combine(field, values.groupValues ?? {}, displayedValues),
      toPropagatedValues(values)
    )
}

/**
 * Builds the regulatory area to send to the API: the group value of the fields unchecked by the user is added
 * to the own value, and the form-only fields are removed.
 */
export function toRegulatoryAreaToSave({
  detachedFields = [],
  groupValues = {},
  ownValues: _ownValues,
  ...regulatoryArea
}: RegulatoryArea.RegulatoryAreaFormValues): RegulatoryArea.RegulatoryAreaFromAPI {
  const ownValues = detachedFields
    .filter(field => !regulatoryArea.inheritedFields?.includes(field))
    .reduce((values, field) => combine(field, groupValues, values), toPropagatedValues(regulatoryArea))

  return { ...regulatoryArea, ...ownValues } as RegulatoryArea.RegulatoryAreaFromAPI
}
