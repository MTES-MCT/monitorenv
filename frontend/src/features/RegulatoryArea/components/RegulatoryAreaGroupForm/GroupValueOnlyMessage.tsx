import styled from 'styled-components'

export function GroupValueOnlyMessage() {
  return (
    <Wrapper>
      <img alt="Information" src="/icons/information_square.svg" />
      <p>
        Les modifications impacteront uniquement les réglementations <Underline>qui utilisent</Underline> la valeur du
        groupe.
      </p>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  align-items: center;
  color: ${p => p.theme.color.blueGray};
  display: flex;
  gap: 8px;
`
const Underline = styled.span`
  text-decoration: underline;
`
