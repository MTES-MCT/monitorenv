import { Identification } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Identification'
import { Infractions } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Infractions'
import { getInfractionSchema } from '@features/Mission/components/MissionForm/Schemas/Infraction'
import { type EnvActionControl, type NewInfraction } from 'domain/entities/missions'
import { useMemo } from 'react'
import styled from 'styled-components'

import type { InfractionFormMode } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/InfractionForm'

type InfractionCardProps = {
  canAddInfraction: boolean
  control: EnvActionControl | undefined
  endDateTimeUtc: string | undefined
  infraction: NewInfraction
  onDuplicate: (infraction: NewInfraction) => void
  onEdit: (mode: InfractionFormMode) => void
  onRemove: () => void
  onRemoveResult: () => void
}
export function InfractionCard({
  canAddInfraction,
  control,
  endDateTimeUtc,
  infraction,
  onDuplicate,
  onEdit,
  onRemove,
  onRemoveResult
}: InfractionCardProps) {
  function getNbTargetMax(actionNumberOfControls: number | undefined, currentInfractionId: string | undefined): number {
    const otherTargets =
      control?.infractions
        .filter(inf => inf.id !== currentInfractionId)
        .reduce((sum, inf) => sum + (inf.nbTarget ?? 0), 0) ?? 0

    return Math.max((actionNumberOfControls ?? 0) - otherTargets, 0)
  }

  const nbTargetMax = control?.actionNumberOfControls
    ? getNbTargetMax(control?.actionNumberOfControls, infraction.id)
    : undefined

  const schema = useMemo(() => getInfractionSchema(endDateTimeUtc, { nbTargetMax }), [endDateTimeUtc, nbTargetMax])

  const isValid = () => {
    try {
      schema.validateSync(infraction)

      return true
    } catch (error) {
      return false
    }
  }

  return (
    <Wrapper $hasError={!isValid()}>
      <Identification
        canAddInfraction={canAddInfraction}
        control={control}
        infraction={infraction}
        onDuplicate={onDuplicate}
        onEdit={onEdit}
        onRemove={onRemove}
      />
      <Infractions infraction={infraction} onEdit={onEdit} onRemove={onRemoveResult} />
    </Wrapper>
  )
}

const Wrapper = styled.div<{ $hasError: boolean }>`
  background: ${p => p.theme.color.white};
  border: 1px solid ${p => (p.$hasError ? p.theme.color.maximumRed : p.theme.color.gainsboro)};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  padding: 0 16px;
`
