import { RegulatoryTagsFilter } from '@components/RegulatoryTagsFilter'
import { RegulatoryThemesFilter } from '@components/RegulatoryThemesFilter'
import { isGroupValueDisplayed } from '@features/RegulatoryArea/propagatedValues'
import { Accent, Button, FormikTextarea, Icon, IconButton } from '@mtes-mct/monitor-ui'
import { parseOptionsToTags } from '@utils/getTagsAsOptions'
import { parseOptionsToThemes } from '@utils/getThemesAsOptions'
import { useFormikContext } from 'formik'
import { useState, type ReactNode } from 'react'
import styled, { css } from 'styled-components'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'
import type { TagOption } from 'domain/entities/tags'
import type { ThemeOption } from 'domain/entities/themes'

type TextKey = 'authorizationPeriods' | 'prohibitionPeriods' | 'resume'

type InheritableTextareaProps = {
  addLabel: string
  field: RegulatoryAreaGroupFields
  isLabelHidden?: boolean
  label: string
  name: TextKey
  placeholder?: string
  rows?: number
}

/**
 * Text of a regulatory area which can display the value of its group:
 * - the group value, read-only (or editable when the user unchecked the field: it is then added to the own value on save);
 * - the own value of the regulatory area, displayed with the "Ajouter" button.
 */
export function InheritableTextarea({
  addLabel,
  field,
  isLabelHidden = false,
  label,
  name,
  placeholder,
  rows
}: InheritableTextareaProps) {
  const { setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()

  if (!isGroupValueDisplayed(values, field)) {
    return (
      <FormikTextarea
        isErrorMessageHidden
        isLabelHidden={isLabelHidden}
        label={label}
        name={name}
        placeholder={placeholder}
        rows={rows}
      />
    )
  }

  const isDetached = !!values.detachedFields?.includes(field)

  return (
    <Wrapper>
      <StyledFormikTextarea
        $isReadOnly={!isDetached}
        isErrorMessageHidden
        isLabelHidden={isLabelHidden}
        label={label}
        name={`groupValues.${name}`}
        placeholder={placeholder}
        readOnly={!isDetached}
        rows={rows}
      />
      <OwnValue addLabel={addLabel} hasValue={!!values[name]} onRemove={() => setFieldValue(name, undefined)}>
        <FormikTextarea isErrorMessageHidden isLabelHidden label={label} name={name} rows={rows} />
      </OwnValue>
    </Wrapper>
  )
}

type InheritableThemesOrTagsProps = {
  addLabel: string
  error?: string
  field: 'THEMES' | 'TAGS'
  isRequired?: boolean
  label: string
}

/** Themes or tags of a regulatory area which can display the ones of its group (see [InheritableTextarea]) */
export function InheritableThemesOrTags({
  addLabel,
  error,
  field,
  isRequired = false,
  label
}: InheritableThemesOrTagsProps) {
  const { setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const key = field === 'THEMES' ? 'themes' : 'tags'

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
      {renderPicker({ isReadOnly: !isDetached, name: `groupValues.${key}`, value: values.groupValues?.[key] ?? [] })}
      <OwnValue addLabel={addLabel} hasValue={(values[key] ?? []).length > 0} onRemove={() => setFieldValue(key, [])}>
        {renderPicker({ isLabelHidden: true, name: key, value: values[key] ?? [] })}
      </OwnValue>
    </Wrapper>
  )
}

/** Own value of the regulatory area, added in addition to the group value. Only one block can be added. */
function OwnValue({
  addLabel,
  children,
  hasValue,
  onRemove
}: {
  addLabel: string
  children: ReactNode
  hasValue: boolean
  onRemove: () => void
}) {
  const [isOpen, setIsOpen] = useState(hasValue)

  if (!isOpen && !hasValue) {
    return (
      <Button accent={Accent.SECONDARY} Icon={Icon.Plus} isFullWidth onClick={() => setIsOpen(true)}>
        {addLabel}
      </Button>
    )
  }

  const remove = () => {
    onRemove()
    setIsOpen(false)
  }

  return (
    <OwnValueWrapper>
      <OwnValueField>{children}</OwnValueField>
      <IconButton accent={Accent.SECONDARY} Icon={Icon.Delete} onClick={remove} title="Supprimer" />
    </OwnValueWrapper>
  )
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const OwnValueWrapper = styled.div`
  display: flex;
  gap: 8px;

  > button {
    align-self: stretch;
    height: auto;
  }
`

const OwnValueField = styled.div`
  flex: 1;
  min-width: 0;
`

const readOnlyBackground = css`
  background-color: ${p => p.theme.color.cultured};
`

const StyledFormikTextarea = styled(FormikTextarea)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > textarea {
        ${readOnlyBackground}
        border: none;
        &:hover,
        &:active,
        &:focus {
          ${readOnlyBackground}
          border: none;
        }
      }
    `}
`

const StyledTagsFilter = styled(RegulatoryTagsFilter)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > div {
        ${readOnlyBackground}
      }
    `}
`

const StyledThemesFilter = styled(RegulatoryThemesFilter)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > div {
        ${readOnlyBackground}
      }
    `}
`
