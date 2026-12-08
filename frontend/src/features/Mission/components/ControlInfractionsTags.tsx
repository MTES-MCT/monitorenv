import { Accent, Tag, TagGroup, THEME } from '@mtes-mct/monitor-ui'

import { getControlInfractionsTags } from '../Missions.helpers'

export function ControlInfractionsTags({ actionNumberOfControls, infractions }) {
  const { adminBreachReports, adminReports, offenseReports, otherAdminReports, otherReports, ras, withoutReports } =
    getControlInfractionsTags(actionNumberOfControls, infractions)

  return (
    <TagGroup data-cy="mission-timeline-infractions-tags" style={{ flex: 1 }}>
      {ras > 0 && <Tag backgroundColor={THEME.color.mediumSeaGreen25}>{ras} RAS</Tag>}
      {withoutReports > 0 && <Tag accent={Accent.PRIMARY}>{withoutReports} RAR</Tag>}
      {adminBreachReports > 0 && <Tag backgroundColor={THEME.color.goldenPoppy25}>{adminBreachReports} RMA</Tag>}
      {adminReports > 0 && <Tag backgroundColor={THEME.color.goldenPoppy25}>{adminReports} CGV</Tag>}
      {otherAdminReports > 0 && <Tag backgroundColor={THEME.color.goldenPoppy25}>{otherAdminReports} AUTRE</Tag>}
      {offenseReports > 0 && <Tag backgroundColor={THEME.color.maximumRed15}>{offenseReports} PV</Tag>}
      {otherReports > 0 && <Tag backgroundColor={THEME.color.maximumRed15}>{otherReports} AUTRE</Tag>}
    </TagGroup>
  )
}
