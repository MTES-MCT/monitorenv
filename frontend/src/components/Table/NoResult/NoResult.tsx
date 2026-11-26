import { CenteredNoResult } from '@components/Table/TableWithSelectableRows/style'
import { Accent, Button, Icon as IconUi, type IconProps } from '@mtes-mct/monitor-ui'

import type { FunctionComponent } from 'react'

type NoResultProps = {
  Icon: FunctionComponent<IconProps>
  columnsLength: number
  onReset: () => void
  title: string
}

export function NoResult({ columnsLength, Icon, onReset, title }: NoResultProps) {
  return (
    <tr>
      <td colSpan={columnsLength}>
        <CenteredNoResult Icon={Icon} title={title}>
          <Button accent={Accent.SECONDARY} Icon={IconUi.Load} onClick={onReset}>
            Réinitialiser les filtres
          </Button>
        </CenteredNoResult>
      </td>
    </tr>
  )
}
