import { RegulatoryTagsFilter } from '@components/RegulatoryTagsFilter'
import { RegulatoryThemesFilter } from '@components/RegulatoryThemesFilter'
import { Textarea } from '@mtes-mct/monitor-ui'
import styled, { css } from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const OwnValueWrapper = styled.div`
  display: flex;
  gap: 8px;

  > button {
    align-self: stretch;
    height: auto;
  }
`

export const GroupValueWrapper = styled.div`
  align-items: flex-end;
  display: flex;
  gap: 8px;
`

export const GroupValueField = styled.div`
  flex: 1;
  min-width: 0;
`

export const OwnValueField = styled.div`
  flex: 1;
  min-width: 0;
`

export const readOnlyBackground = css`
  background-color: ${p => p.theme.color.cultured};
`

export const StyledTextarea = styled(Textarea)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > textarea {
        ${readOnlyBackground}
        border: none;
        &:hover,
        &:active,
        &:focus {
          ${readOnlyBackground}
          border: none;
        }
      }
    `}
`

export const StyledTagsFilter = styled(RegulatoryTagsFilter)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > div {
        ${readOnlyBackground}
      }
    `}
`

export const StyledThemesFilter = styled(RegulatoryThemesFilter)<{ $isReadOnly?: boolean }>`
  ${({ $isReadOnly }) =>
    $isReadOnly &&
    css`
      > div {
        ${readOnlyBackground}
      }
    `}
`

export const ReadOnlyWrapper = styled.div`
  ${readOnlyBackground};
  padding: 8px;
  min-height: 90px;
`
