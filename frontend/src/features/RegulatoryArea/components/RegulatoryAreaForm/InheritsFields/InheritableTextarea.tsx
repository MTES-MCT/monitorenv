import { isGroupValueDisplayed } from '@features/RegulatoryArea/propagatedValues'
import { FormikTextarea } from '@mtes-mct/monitor-ui'
import { useFormikContext } from 'formik'

import { OwnValue } from './OwnValue'
import { StyledFormikTextarea, Wrapper } from './style'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'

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
      <OwnValue
        addLabel={addLabel}
        field={field}
        hasValue={!!values[name]}
        onRemove={() => setFieldValue(name, undefined)}
      >
        <FormikTextarea isErrorMessageHidden isLabelHidden label={label} name={name} rows={rows} />
      </OwnValue>
    </Wrapper>
  )
}
