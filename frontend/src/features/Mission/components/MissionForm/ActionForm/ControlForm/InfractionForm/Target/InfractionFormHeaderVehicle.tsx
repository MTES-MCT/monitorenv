import { InfractionVesselForm } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/Target/InfractionVesselForm'
import { FormikTextInput, LinkButton } from '@mtes-mct/monitor-ui'
import styled from 'styled-components'

import { VehicleTypeEnum } from '../../../../../../../../domain/entities/vehicleType'

type InfractionHeaderType = {
  envActionId: string | undefined
  isDisabled: boolean
  vehiculeType: string | undefined
}

export function InfractionFormHeaderVehicle({ envActionId, isDisabled, vehiculeType }: InfractionHeaderType) {
  return (
    <FormGroup>
      {vehiculeType !== VehicleTypeEnum.VESSEL && (
        <>
          <FormikTextInput
            data-cy="infraction-form-registrationNumber"
            disabled={isDisabled}
            isErrorMessageHidden
            isUndefinedWhenDisabled
            label="Immatriculation"
            name="registrationNumber"
          />

          <FormikTextInput
            data-cy="infraction-form-controlledPersonIdentity"
            disabled={isDisabled}
            isErrorMessageHidden
            isUndefinedWhenDisabled
            label="Identité de la personne contrôlée"
            name="controlledPersonIdentity"
          />
        </>
      )}

      {vehiculeType === VehicleTypeEnum.VESSEL && (
        <InfractionVesselForm envActionId={envActionId} isDisabled={isDisabled} />
      )}
    </FormGroup>
  )
}

const FormGroup = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
`
export const StyledVesselForm = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 16px;

  > .Field-TextInput,
  .Field-NumberInput {
    flex: 1;
  }
`

export const VesselSearchInputWrapper = styled.div`
  display: flex;
  position: relative;
`

export const VesselSearchWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

export const StyledLinkButton = styled(LinkButton)`
  font-size: 11px;
  position: absolute;
  right: 32px;
  transform: translateY(50%);
`
