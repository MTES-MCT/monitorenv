import { useMemo } from 'react'
import styled from 'styled-components'

type TitleProps = {
  isEditing: boolean
}

export function Title({ isEditing }: TitleProps) {
  const title = useMemo(
    () => (isEditing ? 'Ajouter une ou plusieurs cibles en infraction' : 'Contrôle(s) en infraction'),
    [isEditing]
  )

  return (
    <Wrapper>
      {!isEditing && <Circle />}
      <StyledTitle>{title}</StyledTitle>
    </Wrapper>
  )
}
const Wrapper = styled.span`
  align-items: center;
  display: flex;
  gap: 4px;
`
const Circle = styled.div`
  background-color: ${p => p.theme.color.maximumRed};
  border-radius: 50%;
  display: inline-block;
  height: 10px;
  width: 10px;
`

const StyledTitle = styled.span`
  color: ${p => p.theme.color.slateGray};
`
