import { Accent, Button, Icon, IconButton } from '@mtes-mct/monitor-ui'
import { useFormikContext } from 'formik'
import { type ReactNode, useState } from 'react'

import { OwnValueField, OwnValueWrapper } from './style'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'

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
  const { values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const [isOpen, setIsOpen] = useState(hasValue)

  if (!values.inheritedFields?.includes(field)) {
    return null
  }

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
