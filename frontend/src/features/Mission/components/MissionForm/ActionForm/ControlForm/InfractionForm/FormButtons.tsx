import { NewInfractionSchema } from '@features/Mission/components/MissionForm/Schemas/Infraction'
import { infractionWithoutReport, pendingInfraction } from '@features/Mission/Missions.helpers'
import { Accent, Button } from '@mtes-mct/monitor-ui'
import { InfractionTypeEnum, type NewInfraction } from 'domain/entities/missions'
import { useFormikContext } from 'formik'
import styled from 'styled-components'

export type InfractionFormMode = 'ALL' | 'TARGET_ONLY' | 'INFRACTION_ONLY'

type FormButtonsProps = {
  mode: InfractionFormMode
  onCancel: () => void
  onValidate: () => void
}

export function FormButtons({ mode, onCancel, onValidate }: FormButtonsProps) {
  const { setValues, values: draftInfraction } = useFormikContext<NewInfraction>()

  const isValid = () => {
    try {
      NewInfractionSchema.validateSync(draftInfraction)

      return true
    } catch (error) {
      return false
    }
  }

  const handleValidate = () => {
    if (draftInfraction.infractionType === InfractionTypeEnum.WAITING) {
      setValues(pendingInfraction(draftInfraction))
      onValidate()

      return
    }
    if (draftInfraction.infractionType === InfractionTypeEnum.WITHOUT_REPORT) {
      setValues(infractionWithoutReport(draftInfraction))
      onValidate()

      return
    }
    onValidate()
  }

  return (
    <ButtonContainer>
      <Button accent={Accent.SECONDARY} onClick={onCancel}>
        Annuler
      </Button>
      <Button data-cy="infraction-form-validate" disabled={!isValid()} onClick={handleValidate} type="submit">
        {mode === 'TARGET_ONLY' ? 'Valider la cible' : "Valider l'infraction"}
      </Button>
    </ButtonContainer>
  )
}

const ButtonContainer = styled.div`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
`
