import { Accent, Button, Icon, IconButton } from '@mtes-mct/monitor-ui'
import { useFormikContext } from 'formik'
import { type ReactNode, useState } from 'react'

import { OwnValueField, OwnValueWrapper } from './style'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'

/** State of the own value field displayed below the group value of an inherited field */
export function useOwnValue(field: RegulatoryAreaGroupFields, hasValue: boolean) {
  const { values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const [isOpen, setIsOpen] = useState(hasValue)

  const isInherited = !!values.inheritedFields?.includes(field)

  return {
    close: () => setIsOpen(false),
    /** The user can add an own value in addition to the group value */
    isAddable: isInherited && !isOpen && !hasValue,
    isDisplayed: isInherited && (isOpen || hasValue),
    open: () => setIsOpen(true)
  }
}

export function OwnValue({
  addLabel,
  children,
  field,
  hasValue,
  onRemove
}: {
  addLabel: string
  children: ReactNode
  field: RegulatoryAreaGroupFields
  hasValue: boolean
  onRemove: () => void
}) {
  const ownValue = useOwnValue(field, hasValue)

  if (ownValue.isAddable) {
    return (
      <Button accent={Accent.SECONDARY} Icon={Icon.Plus} isFullWidth onClick={ownValue.open}>
        {addLabel}
      </Button>
    )
  }

  if (!ownValue.isDisplayed) {
    return null
  }

  return (
    <OwnValueWithRemove onRemove={onRemove} onRemoved={ownValue.close}>
      {children}
    </OwnValueWithRemove>
  )
}

/** The own value field, with a button to remove it */
export function OwnValueWithRemove({
  children,
  onRemove,
  onRemoved
}: {
  children: ReactNode
  onRemove: () => void
  onRemoved: () => void
}) {
  const remove = () => {
    onRemove()
    onRemoved()
  }

  return (
    <OwnValueWrapper>
      <OwnValueField>{children}</OwnValueField>
      <IconButton accent={Accent.SECONDARY} Icon={Icon.Delete} onClick={remove} title="Supprimer" />
    </OwnValueWrapper>
  )
}
