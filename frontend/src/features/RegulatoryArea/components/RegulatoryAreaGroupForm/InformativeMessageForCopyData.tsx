import { Accent, Button, Icon } from '@mtes-mct/monitor-ui'
import styled from 'styled-components'

import { ConflictingRegulatoryAreas } from './ConflictingRegulatoryAreas'

import type { RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import type { RegulatoryArea } from '@features/RegulatoryArea/types'

type InformativeMessageForCopyDataProps = {
  activeButton?: boolean
  field: RegulatoryAreaGroupFields
  onConfirm: () => void
  onReject: () => void
  regulatoryAreas: RegulatoryArea.RegulatoryAreaFromAPI[]
  text: React.ReactNode
  title: string
}
export function InformativeMessageForCopyData({
  activeButton,
  field,
  onConfirm,
  onReject,
  regulatoryAreas,
  text,
  title
}: InformativeMessageForCopyDataProps) {
  return (
    <Wrapper>
      <div>
        <MessageTitle>{title} par défaut</MessageTitle>
        <p>{text}</p>
        <ConflictingRegulatoryAreas field={field} regulatoryAreas={regulatoryAreas} title={title} />
      </div>
      <ButtonsWrapper>
        <StyledButton $isActive={activeButton} accent={Accent.TERTIARY} Icon={Icon.Confirm} onClick={onConfirm}>
          Oui
        </StyledButton>
        <StyledButton $isActive={activeButton === false} accent={Accent.TERTIARY} Icon={Icon.Reject} onClick={onReject}>
          Non
        </StyledButton>
      </ButtonsWrapper>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  background-color: ${p => p.theme.color.blueGray25};
  border: 1px solid ${p => p.theme.color.blueGray};
  display: flex;
  gap: 16px;
  padding: 16px;
`
const ButtonsWrapper = styled.div`
  align-self: flex-end;
  display: flex;
  margin-top: 16px;
`
const MessageTitle = styled.p`
  color: #45688a;
  font-weight: bold;
  margin-bottom: 8px;
`

const StyledButton = styled(Button)<{ $isActive?: boolean }>`
  background-color: ${p => (p.$isActive ? p.theme.color.blueGray : 'transparent')};
  border: 1px solid ${p => p.theme.color.blueGray};
  > span {
    color: ${p => (p.$isActive ? p.theme.color.white : p.theme.color.gunMetal)};
  }
`
