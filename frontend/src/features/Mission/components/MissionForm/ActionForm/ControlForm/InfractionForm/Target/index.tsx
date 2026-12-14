import { Tooltip } from '@components/Tooltip'
import { FormikNumberInput, Icon } from '@mtes-mct/monitor-ui'
import styled from 'styled-components'

import { InfractionFormHeaderCompany } from './InfractionFormHeaderCompany'
import { InfractionFormHeaderIndividual } from './InfractionFormHeaderIndividual'
import { InfractionFormHeaderVehicle } from './InfractionFormHeaderVehicle'
import { TargetTypeEnum } from '../../../../../../../../domain/entities/targetType'

import type { EnvActionControl } from '../../../../../../../../domain/entities/missions'

type InfractionFormProps = {
  control: EnvActionControl | undefined
  nbTarget: number
}

export function Target({ control, nbTarget }: InfractionFormProps) {
  const disableIdentificationFields = nbTarget > 1

  return (
    <>
      <NbTargetWrapper>
        <NbTargetInput
          data-cy="infraction-form-nbTarget"
          isRequired
          label="Nb de cibles avec cette infraction"
          min={1}
          name="nbTarget"
        />
        <StyledTooltip Icon={Icon.AttentionFilled} isSideWindow orientation="TOP_LEFT">
          Ne déclarez plusieurs cibles dans une infraction que dans le cas où les unités n&apos;ont pas transmis de
          données permettant de les identifier (nom, immatriculation…)
        </StyledTooltip>
      </NbTargetWrapper>
      {control?.actionTargetType === TargetTypeEnum.VEHICLE && (
        <InfractionFormHeaderVehicle
          envActionId={control.id}
          isDisabled={disableIdentificationFields}
          vehiculeType={control.vehicleType}
        />
      )}

      {control?.actionTargetType === TargetTypeEnum.COMPANY && (
        <InfractionFormHeaderCompany isDisabled={disableIdentificationFields} />
      )}

      {control?.actionTargetType === TargetTypeEnum.INDIVIDUAL && (
        <InfractionFormHeaderIndividual isDisabled={disableIdentificationFields} />
      )}
    </>
  )
}

const NbTargetWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: end;
`
const StyledTooltip = styled(Tooltip)`
  display: flex;
  width: 50%;
`
const NbTargetInput = styled(FormikNumberInput)`
  width: 100%;
`
