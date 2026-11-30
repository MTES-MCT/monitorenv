import { describe, expect, it } from '@jest/globals'

import { concatTexts, getDisplayedValues, mergeThemes, toRegulatoryAreaToSave } from './propagatedValues'

import type { RegulatoryArea } from './types'

const groupValues: RegulatoryArea.PropagatedValues = {
  prohibitionPeriods: "Interdit l'hiver",
  resume: 'Résumé du groupe',
  tags: [{ id: 1, name: 'Tag du groupe', subTags: [] }],
  themes: [{ id: 1, name: 'Thème', subThemes: [{ id: 11, name: 'Sous-thème du groupe', subThemes: [] }] }]
}

const aFormValues = (values: Partial<RegulatoryArea.RegulatoryAreaFormValues>) =>
  ({
    detachedFields: [],
    groupValues,
    id: 1,
    inheritedFields: [],
    polyName: 'Zone',
    resume: 'Résumé de la zone',
    tags: [],
    themes: [{ id: 1, name: 'Thème', subThemes: [{ id: 12, name: 'Sous-thème de la zone', subThemes: [] }] }],
    ...values
  }) as RegulatoryArea.RegulatoryAreaFormValues

describe('propagatedValues', () => {
  it('concatTexts should put the group text first, separated by a blank line, and ignore blank texts', () => {
    expect(concatTexts('Groupe', 'Zone')).toEqual('Groupe\n\nZone')
    expect(concatTexts('Groupe', ' ')).toEqual('Groupe')
    expect(concatTexts(undefined, 'Zone')).toEqual('Zone')
    expect(concatTexts(undefined, '')).toBeUndefined()
  })

  it('mergeThemes should merge the sub-themes of a theme both in the group and in the regulatory area', () => {
    const themes = mergeThemes(groupValues.themes, aFormValues({}).themes)

    expect(themes).toHaveLength(1)
    expect(themes[0]?.subThemes.map(({ id }) => id)).toEqual([11, 12])
  })

  it('getDisplayedValues should add the group value only for the inherited or unchecked fields', () => {
    const displayedValues = getDisplayedValues(
      aFormValues({ detachedFields: ['PROHIBITION_PERIODS'], inheritedFields: ['RESUME'] })
    )

    expect(displayedValues.resume).toEqual('Résumé du groupe\n\nRésumé de la zone')
    expect(displayedValues.prohibitionPeriods).toEqual("Interdit l'hiver")
    // Not inherited: only the own themes
    expect(displayedValues.themes?.[0]?.subThemes.map(({ id }) => id)).toEqual([12])
  })

  it('toRegulatoryAreaToSave should add the edited group value of the unchecked fields to the own value', () => {
    const regulatoryArea = toRegulatoryAreaToSave(
      aFormValues({
        detachedFields: ['RESUME', 'THEMES'],
        groupValues: { ...groupValues, resume: 'Résumé du groupe modifié' },
        inheritedFields: ['TAGS']
      })
    )

    expect(regulatoryArea.resume).toEqual('Résumé du groupe modifié\n\nRésumé de la zone')
    expect(regulatoryArea.themes?.[0]?.subThemes.map(({ id }) => id)).toEqual([11, 12])
    // Still inherited: the group value is not copied
    expect(regulatoryArea.tags).toEqual([])
    expect(regulatoryArea.inheritedFields).toEqual(['TAGS'])
    expect(regulatoryArea).not.toHaveProperty('groupValues')
    expect(regulatoryArea).not.toHaveProperty('detachedFields')
  })
})
