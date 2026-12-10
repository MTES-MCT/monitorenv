import { StyledDeleteIconButton } from '@features/Mission/components/MissionForm/ActionForm/style'
import { Accent, Icon, IconButton, Tag, THEME } from '@mtes-mct/monitor-ui'
import { type EnvActionControl, type NewInfraction } from 'domain/entities/missions'
import { TargetTypeEnum, TargetTypeLabels } from 'domain/entities/targetType'
import { VehicleTypeEnum, vehicleTypeLabels } from 'domain/entities/vehicleType'
import styled from 'styled-components'

import type { InfractionFormMode } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/InfractionForm'

type InfractionCardProps = {
  canAddInfraction: boolean
  control: EnvActionControl | undefined
  infraction: NewInfraction
  onDuplicate: (infraction: NewInfraction) => void
  onEdit: (mode: InfractionFormMode) => void
  onRemove: () => void
}
export function Identification({
  canAddInfraction,
  control,
  infraction,
  onDuplicate,
  onEdit,
  onRemove
}: InfractionCardProps) {
  const displayIdentification = () => {
    const defaultIdentification = () => {
      if (!control?.actionTargetType) {
        return 'Cible non renseignée'
      }
      const targetType = TargetTypeLabels[control.actionTargetType].toLowerCase()
      if (infraction.nbTarget > 1) {
        return targetType
          .split(' ')
          .map((word: string) => `${word}s`)
          .join(' ')
      }

      return targetType
    }
    const identification: string[] = [defaultIdentification()]

    const addToIdentification = (identity: string | number | null | undefined) => {
      if (identity) {
        identification.push(String(identity))
      }
    }

    const addDefaultVehicleIdentification = () => {
      if (!control?.vehicleType) {
        return
      }
      identification.push(vehicleTypeLabels[control.vehicleType].label)
    }

    const addVehicleIdentification = () => {
      addToIdentification(infraction.registrationNumber)
    }

    const addVesselIdentification = () => {
      addToIdentification(infraction.vesselName)

      if (infraction.mmsi) {
        identification.push(infraction.mmsi)
      } else if (infraction.imo) {
        identification.push(infraction.imo)
      } else if (infraction.registrationNumber) {
        identification.push(infraction.registrationNumber)
      } else if (infraction.controlledPersonIdentity) {
        identification.push(infraction.controlledPersonIdentity)
      } else {
        addDefaultVehicleIdentification()
      }
      addToIdentification(infraction.vesselSize)
    }

    switch (control?.actionTargetType) {
      case TargetTypeEnum.VEHICLE:
        switch (control.vehicleType) {
          case VehicleTypeEnum.OTHER_SEA:
          case VehicleTypeEnum.VEHICLE_AIR:
          case VehicleTypeEnum.VEHICLE_LAND:
            addVehicleIdentification()
            break
          case VehicleTypeEnum.VESSEL:
            addVesselIdentification()
            break
          default:
            addToIdentification('Type non renseigné')
            break
        }
        break

      case TargetTypeEnum.COMPANY:
        addToIdentification(infraction.companyName)
        addToIdentification(infraction.controlledPersonIdentity)
        break

      case TargetTypeEnum.INDIVIDUAL:
        addToIdentification(infraction.controlledPersonIdentity)
        break

      default:
        break
    }

    return identification.join(' - ')
  }

  return (
    <Wrapper data-cy="infraction-identification">
      <Tag backgroundColor={THEME.color.gainsboro}>{infraction.nbTarget}</Tag>
      <span> {displayIdentification()}</span>
      <IconButton
        accent={Accent.TERTIARY}
        Icon={Icon.EditUnbordered}
        onClick={() => onEdit('TARGET_ONLY')}
        title="Modifier la cible"
      />
      <ButtonsWrapper>
        <IconButton
          accent={Accent.TERTIARY}
          data-cy="duplicate-infraction"
          disabled={!canAddInfraction}
          Icon={Icon.Duplicate}
          onClick={() => onDuplicate(infraction)}
          title="Dupliquer l'infraction"
        />
        <StyledDeleteIconButton
          accent={Accent.TERTIARY}
          Icon={Icon.Delete}
          onClick={onRemove}
          title="Supprimer l'infraction"
        />
      </ButtonsWrapper>
    </Wrapper>
  )
}
const ButtonsWrapper = styled.div`
  display: flex;
  gap: 8px;
  margin-left: auto;
`

const Wrapper = styled.span`
  background-color: ${p => p.theme.color.white};
  border-bottom: 1px solid ${p => p.theme.color.lightGray};
  color: ${p => p.theme.color.gunMetal};
  display: flex;
  font-weight: 500;
  gap: 8px;
  padding: 16px 0 8px;
`
