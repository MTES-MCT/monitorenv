import { RichTextValue } from '@components/RichTextValue'
import { WysiwygField } from '@components/WysiwygField'
import { isGroupValueDisplayed } from '@features/RegulatoryArea/propagatedValues'
import { useFormikContext } from 'formik'

import { OwnValue } from './OwnValue'
import { Wrapper, ReadOnlyWrapper } from './style'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'

type TextKey = 'authorizationPeriods' | 'prohibitionPeriods' | 'resume'

type InheritableTextareaProps = {
  addLabel: string
  field: RegulatoryAreaGroupFields
  label?: string
  name: TextKey
  placeholder?: string
}

export function InheritableTextarea({ addLabel, field, label, name, placeholder }: InheritableTextareaProps) {
  const { errors, setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()

  if (!isGroupValueDisplayed(values, field)) {
    return (
      <WysiwygField
        label={label}
        name={name}
        onChange={value => setFieldValue(name, value)}
        placeholder={placeholder}
        value={values[name]}
      />
    )
  }

  const isDetached = !!values.detachedFields?.includes(field)

  return (
    <Wrapper>
      {isDetached ? (
        <WysiwygField
          label={label}
          name={`groupValues.${name}`}
          onChange={value => setFieldValue(`groupValues.${name}`, value)}
          placeholder={placeholder}
          value={values.groupValues?.[name]}
        />
      ) : (
        <ReadOnlyWrapper data-cy={`read-only-field-${name}`}>
          <RichTextValue value={values.groupValues?.[name]} />
        </ReadOnlyWrapper>
      )}
      <OwnValue
        addLabel={addLabel}
        field={field}
        hasValue={!!values[name]}
        onRemove={() => setFieldValue(name, undefined)}
      >
        <WysiwygField
          error={errors.groupValues?.[name]}
          label={label}
          name={name}
          onChange={value => setFieldValue(name, value)}
          placeholder={placeholder}
          value={values[name]}
        />
      </OwnValue>
    </Wrapper>
  )
}
