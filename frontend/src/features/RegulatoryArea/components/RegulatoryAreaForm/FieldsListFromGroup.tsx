import { useGetLayerNamesQuery } from '@api/regulatoryAreasAPI'
import { PROPAGATED_FIELD_TO_VALUE_KEY, toPropagatedValues } from '@features/RegulatoryArea/propagatedValues'
import { RegulatoryArea } from '@features/RegulatoryArea/types'
import { Checkbox, Tooltip } from '@mtes-mct/monitor-ui'
import { displayTags } from '@utils/getTagsAsOptions'
import { displayThemes } from '@utils/getThemesAsOptions'
import { useFormikContext } from 'formik'
import styled from 'styled-components'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'

type FieldsListFromGroupProps = {
  /** Fields propagated by the group of the regulatory area */
  propagatedFields: RegulatoryAreaGroupFields[]
}

/**
 * Checked: the value of the group is displayed, read-only, in addition to the own value of the regulatory area.
 * Unchecked: the value of the group becomes editable. It is added to the own value of the regulatory area on save.
 */
export function FieldsListFromGroup({ propagatedFields }: FieldsListFromGroupProps) {
  const { setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const { data: layerNames } = useGetLayerNamesQuery()

  const updateInheritedFields = (checked: boolean | undefined, field: RegulatoryAreaGroupFields) => {
    const inheritedFields = (values.inheritedFields ?? []).filter(inheritedField => inheritedField !== field)
    const detachedFields = (values.detachedFields ?? []).filter(detachedField => detachedField !== field)

    if (checked) {
      setFieldValue('inheritedFields', [...inheritedFields, field])
      setFieldValue('detachedFields', detachedFields)
      // The changes made to the group value are discarded
      const group = layerNames?.find(
        ({ group: { layerName, location } }) => layerName === values.layerName && location === values.location
      )?.group
      const key = PROPAGATED_FIELD_TO_VALUE_KEY[field]
      setFieldValue(`groupValues.${key}`, toPropagatedValues(group)[key])

      return
    }

    setFieldValue('inheritedFields', inheritedFields)
    setFieldValue('detachedFields', [...detachedFields, field])
  }

  const toolTipText = (field: RegulatoryAreaGroupFields) => {
    switch (field) {
      case 'THEMES':
        return displayThemes(values.groupValues?.themes)
      case 'TAGS':
        return displayTags(values.groupValues?.tags)
      default:
        return values.groupValues?.[PROPAGATED_FIELD_TO_VALUE_KEY[field] as 'resume']
    }
  }

  return (
    <Wrapper>
      <div>
        <Title>Éléments par défaut du groupe</Title>
        <Text>
          Décocher un champ défini par défaut au niveau du groupe pour le rendre éditable et y indiquer une autre valeur
        </Text>
      </div>
      <FieldsWrapper>
        {propagatedFields.map(field => (
          <FieldLine key={field}>
            <Checkbox
              checked={!!values.inheritedFields?.includes(field)}
              label={RegulatoryArea.DATA_FROM_GROUP.find(({ value }) => value === field)?.label}
              name={field}
              onChange={checked => updateInheritedFields(checked, field)}
            />
            <Tooltip>{toolTipText(field)}</Tooltip>
          </FieldLine>
        ))}
      </FieldsWrapper>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  background-color: ${p => p.theme.color.blueGray25};
  border: 1px solid ${p => p.theme.color.blueGray};
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
`

const Title = styled.p`
  color: #45688a;
  font-weight: bold;
`
const Text = styled.span`
  color: ${p => p.theme.color.slateGray};
`
const FieldLine = styled.div`
  align-items: center;
  display: flex;
  gap: 4px;
`
const FieldsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`
