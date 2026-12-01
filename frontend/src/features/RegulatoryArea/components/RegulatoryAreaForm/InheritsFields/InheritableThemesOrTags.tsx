import { isGroupValueDisplayed } from '@features/RegulatoryArea/propagatedValues'
import { Accent, Icon, IconButton } from '@mtes-mct/monitor-ui'
import { parseOptionsToTags } from '@utils/getTagsAsOptions'
import { parseOptionsToThemes } from '@utils/getThemesAsOptions'
import { useFormikContext } from 'formik'

import { OwnValueWithRemove, useOwnValue } from './OwnValue'
import { GroupValueField, GroupValueWrapper, StyledTagsFilter, StyledThemesFilter, Wrapper } from './style'

import type { RegulatoryArea } from '@features/RegulatoryArea/types'
import type { TagOption } from 'domain/entities/tags'
import type { ThemeOption } from 'domain/entities/themes'

type InheritableThemesOrTagsProps = {
  addLabel: string
  error?: string
  field: 'THEMES' | 'TAGS'
  isRequired?: boolean
  label: string
}

export function InheritableThemesOrTags({
  addLabel,
  error,
  field,
  isRequired = false,
  label
}: InheritableThemesOrTagsProps) {
  const { setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const key = field === 'THEMES' ? 'themes' : 'tags'
  const ownValue = useOwnValue(field, (values[key] ?? []).length > 0)

  const setValue = (name: string) => (nextValue: ThemeOption[] | TagOption[] | undefined) =>
    setFieldValue(
      name,
      field === 'THEMES'
        ? parseOptionsToThemes((nextValue ?? []) as ThemeOption[])
        : parseOptionsToTags((nextValue ?? []) as TagOption[])
    )

  const renderPicker = ({
    isLabelHidden = false,
    isReadOnly = false,
    name,
    value
  }: {
    isLabelHidden?: boolean
    isReadOnly?: boolean
    name: string
    value: any[]
  }) => {
    if (field === 'THEMES') {
      return (
        <StyledThemesFilter
          $isReadOnly={isReadOnly}
          error={error}
          isErrorMessageHidden
          isLabelHidden={isLabelHidden}
          isRequired={isRequired}
          isTransparent={false}
          label={label}
          onChange={setValue(name)}
          readOnly={isReadOnly}
          shouldShowLabels
          value={value}
        />
      )
    }

    return (
      <StyledTagsFilter
        $isReadOnly={isReadOnly}
        error={error}
        isErrorMessageHidden
        isLabelHidden={isLabelHidden}
        isRequired={isRequired}
        isTransparent={false}
        label={label}
        onChange={setValue(name)}
        readOnly={isReadOnly}
        shouldShowLabels
        value={value}
      />
    )
  }

  if (!isGroupValueDisplayed(values, field)) {
    return renderPicker({ name: key, value: values[key] ?? [] })
  }

  const isDetached = !!values.detachedFields?.includes(field)

  return (
    <Wrapper>
      <GroupValueWrapper>
        <GroupValueField>
          {renderPicker({
            isReadOnly: !isDetached,
            name: `groupValues.${key}`,
            value: values.groupValues?.[key] ?? []
          })}
        </GroupValueField>
        {ownValue.isAddable && (
          <IconButton accent={Accent.SECONDARY} Icon={Icon.Plus} onClick={ownValue.open} title={addLabel} />
        )}
      </GroupValueWrapper>
      {ownValue.isDisplayed && (
        <OwnValueWithRemove onRemove={() => setFieldValue(key, [])} onRemoved={ownValue.close}>
          {renderPicker({ isLabelHidden: true, name: key, value: values[key] ?? [] })}
        </OwnValueWithRemove>
      )}
    </Wrapper>
  )
}
