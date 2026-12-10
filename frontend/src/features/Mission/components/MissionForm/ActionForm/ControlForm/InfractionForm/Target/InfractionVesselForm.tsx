import { VesselTypeSelector } from '@features/commonComponents/VesselTypeSelector'
import { VesselSearchForm } from '@features/Vessel/components/VesselSearchForm'
import { isVesselsEnabled } from '@features/Vessel/utils'
import { FormikNumberInput, FormikTextInput } from '@mtes-mct/monitor-ui'
import { useFormikContext } from 'formik'
import { useState } from 'react'

import { StyledVesselForm } from './InfractionFormHeaderVehicle'

import type { Infraction } from '../../../../../../../../domain/entities/missions'

type VesselFormProps = {
  envActionId: string | undefined
  isDisabled: boolean
}

export function InfractionVesselForm({ envActionId, isDisabled }: VesselFormProps) {
  const { values: infraction } = useFormikContext<Infraction>()
  const isUnknown =
    !infraction.vesselShipId &&
    !!(
      infraction.mmsi ||
      infraction.imo ||
      infraction.registrationNumber ||
      infraction.vesselName ||
      infraction.vesselSize ||
      infraction.vesselType ||
      infraction.controlledPersonIdentity
    )
  const [isUnknownVessel, setIsUnknownVessel] = useState(isUnknown)

  return (
    <>
      <VesselSearchForm
        batchId={infraction.vesselBatchId}
        envActionId={envActionId}
        isHistoryReadOnly
        isLight={false}
        isUnknown={isUnknownVessel}
        onIsUnknown={isChecked => setIsUnknownVessel(!!isChecked)}
        rowNumber={infraction.vesselRowNumber}
        shipId={infraction.vesselShipId}
      />
      {(isUnknownVessel || !isVesselsEnabled()) && (
        <>
          <StyledVesselForm>
            <FormikTextInput
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="MMSI"
              name="mmsi"
            />
            <FormikTextInput
              data-cy="infraction-form-vesselName"
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="Nom du navire"
              name="vesselName"
            />
          </StyledVesselForm>
          <StyledVesselForm>
            <FormikTextInput
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="IMO"
              name="imo"
            />
            <FormikTextInput
              data-cy="infraction-form-controlledPersonIdentity"
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="Nom du capitaine"
              name="controlledPersonIdentity"
            />
          </StyledVesselForm>
          <StyledVesselForm>
            <FormikTextInput
              data-cy="infraction-form-registrationNumber"
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="Immatriculation"
              name="registrationNumber"
            />
            <FormikNumberInput
              data-cy="infraction-form-vessel-size"
              disabled={isDisabled}
              isErrorMessageHidden
              isUndefinedWhenDisabled
              label="Taille"
              name="vesselSize"
            />
          </StyledVesselForm>
          <StyledVesselForm>
            <VesselTypeSelector disabled={isDisabled} name="vesselType" style={{ flex: '0 1 48.5%' }} />
          </StyledVesselForm>
        </>
      )}
    </>
  )
}
