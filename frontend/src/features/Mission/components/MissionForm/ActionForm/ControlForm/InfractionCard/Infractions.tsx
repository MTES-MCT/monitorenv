import { Tags } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Tags'
import { StyledDeleteIconButton } from '@features/Mission/components/MissionForm/ActionForm/style'
import { Accent, Icon, IconButton } from '@mtes-mct/monitor-ui'
import { type NewInfraction } from 'domain/entities/missions'
import styled from 'styled-components'

import type { InfractionFormMode } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/InfractionForm'

type InfractionProps = {
  infraction: NewInfraction
  onEdit: (mode: InfractionFormMode) => void
  onRemove: () => void
}
export function Infractions({ infraction, onEdit, onRemove }: InfractionProps) {
  return (
    <SummaryDetails>
      <Tags infraction={infraction} />
      <ButtonsWrapper>
        <IconButton
          accent={Accent.TERTIARY}
          Icon={Icon.EditUnbordered}
          onClick={() => onEdit('INFRACTION_ONLY')}
          title="Modifier l'infraction"
        />
        <StyledDeleteIconButton
          accent={Accent.TERTIARY}
          Icon={Icon.Delete}
          onClick={() => onRemove()}
          title="Supprimer l'infraction"
        />
      </ButtonsWrapper>
    </SummaryDetails>
  )
}

const ButtonsWrapper = styled.div`
  display: flex;
  gap: 8px;
  margin-left: auto;
`

const SummaryDetails = styled.div`
  background: ${p => p.theme.color.white};
  display: flex;
  padding: 16px 0 8px;
`
