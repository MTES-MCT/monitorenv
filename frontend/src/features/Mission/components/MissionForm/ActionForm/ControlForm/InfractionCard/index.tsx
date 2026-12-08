import { Identification } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Identification'
import { Infractions } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Infractions'
import { type EnvActionControl, type NewInfraction } from 'domain/entities/missions'
import styled from 'styled-components'

import type { InfractionFormMode } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/InfractionForm'

type InfractionCardProps = {
  canAddInfraction: boolean
  control: EnvActionControl | undefined
  infraction: NewInfraction
  onDuplicate: (infraction: NewInfraction) => void
  onEdit: (mode: InfractionFormMode) => void
  onRemove: () => void
}
export function InfractionCard({
  canAddInfraction,
  control,
  infraction,
  onDuplicate,
  onEdit,
  onRemove
}: InfractionCardProps) {
  return (
    <Wrapper>
      <Summary>
        <Identification
          canAddInfraction={canAddInfraction}
          control={control}
          infraction={infraction}
          onDuplicate={onDuplicate}
          onEdit={onEdit}
          onRemove={onRemove}
        />
        <Infractions infraction={infraction} onEdit={onEdit} onRemove={onRemove} />
      </Summary>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  background: ${p => p.theme.color.white};
  border: 1px solid ${p => p.theme.color.gainsboro};
  display: flex;
  justify-content: space-between;
`

const Summary = styled.div`
  width: 100%;
  padding: 0 16px;
`
