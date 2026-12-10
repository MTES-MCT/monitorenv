import { Accent, Icon, Tag, THEME } from '@mtes-mct/monitor-ui'
import styled from 'styled-components'

import { InfractionTypeEnum, type NewInfraction } from '../../../../../../../domain/entities/missions'

type TagsProps = {
  infraction: NewInfraction
}

export function Tags({ infraction }: TagsProps) {
  return (
    <Wrapper>
      {infraction.infractionType === InfractionTypeEnum.WITHOUT_REPORT && <Tag accent={Accent.PRIMARY}>RAR</Tag>}
      {infraction.infractionType === InfractionTypeEnum.WAITING && (
        <Tag accent={Accent.PRIMARY} Icon={Icon.AttentionFilled}>
          EN ATTENTE
        </Tag>
      )}
      {infraction.offenseReport && <Tag backgroundColor={THEME.color.maximumRed15}>PV</Tag>}
      {infraction.otherReport && <Tag backgroundColor={THEME.color.maximumRed15}>AUTRE</Tag>}
      {infraction.administrativeReport && <Tag backgroundColor={THEME.color.goldenPoppy25}>CGV</Tag>}
      {infraction.administrativeBreachReport && <Tag backgroundColor={THEME.color.goldenPoppy25}>RMA</Tag>}
      {infraction.otherAdministrativeReport && <Tag backgroundColor={THEME.color.goldenPoppy25}>AUTRE</Tag>}

      {infraction.seizure && <Tag borderColor={THEME.color.lightGray}>APPR./SAISIE</Tag>}
      {infraction.formalNotice && <Tag borderColor={THEME.color.lightGray}>MED</Tag>}
      {infraction.fixedFine && <Tag borderColor={THEME.color.lightGray}>AMENDE</Tag>}
      {infraction.administrativeSanction && <Tag borderColor={THEME.color.lightGray}>SANCTION ADMIN.</Tag>}
      {infraction.alternativeToProsecution && <Tag borderColor={THEME.color.lightGray}>ALT. POURSUITES</Tag>}
      {infraction.judgment && <Tag borderColor={THEME.color.lightGray}>JUGEMENT</Tag>}
      {infraction.regularization && <Tag borderColor={THEME.color.lightGray}>RÉGUL.</Tag>}

      {(infraction.natinf ?? []).length > 0 && (
        <Tag accent={Accent.PRIMARY}>NATINF {infraction.natinf?.length && `: ${infraction.natinf?.join(', ')}`}</Tag>
      )}
    </Wrapper>
  )
}

const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`
