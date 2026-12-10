import { InfractionCard } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard'
import { Identification } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Identification'
import { Infractions } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionCard/Infractions'
import { FormButtons } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/FormButtons'
import { type EnvActionControl, type NewInfraction } from 'domain/entities/missions'
import { useFormikContext } from 'formik'
import styled from 'styled-components'

import { Result } from './Result'
import { Target } from './Target'

export type InfractionFormMode = 'ALL' | 'TARGET_ONLY' | 'INFRACTION_ONLY'

type InfractionFormProps = {
  canAddInfraction: boolean
  control: EnvActionControl | undefined
  endDateTimeUtc: string | undefined
  isEditing: boolean
  mode: InfractionFormMode
  onCancel: () => void
  onDuplicate: (infraction: NewInfraction) => void
  onEdit: (mode: InfractionFormMode) => void
  onRemove: () => void
  onValidate: () => void
}

export function InfractionForm({
  canAddInfraction,
  control,
  endDateTimeUtc,
  isEditing,
  mode,
  onCancel,
  onDuplicate,
  onEdit,
  onRemove,
  onValidate
}: InfractionFormProps) {
  const { setValues, values: draftInfraction } = useFormikContext<NewInfraction>()

  const handleRemoveResult = () => {
    setValues({
      ...draftInfraction,
      administrativeBreachReport: false,
      administrativeReport: false,
      administrativeSanction: false,
      alternativeToProsecution: false,
      fixedFine: false,
      formalNotice: false,
      judgment: false,
      natinf: [],
      nbTarget: 1,
      observations: undefined,
      offenseReport: false,
      otherAdministrativeReport: false,
      otherReport: false,
      regularization: false,
      seizure: false
    })
    onEdit('INFRACTION_ONLY')
  }

  return (
    <>
      {isEditing ? (
        <>
          <Wrapper>
            <StyledTitle>Ajouter une ou plusieurs cibles en infraction</StyledTitle>
          </Wrapper>
          {mode === 'TARGET_ONLY' && (
            <>
              <FormWrapper data-cy="infraction-form">
                <Target control={control} nbTarget={draftInfraction.nbTarget} />
                <FormButtons mode={mode} onCancel={onCancel} onValidate={onValidate} />
              </FormWrapper>
              <Infractions infraction={draftInfraction} onEdit={onEdit} onRemove={onRemove} />
            </>
          )}

          {mode === 'INFRACTION_ONLY' && (
            <>
              <Identification
                canAddInfraction={canAddInfraction}
                control={control}
                infraction={draftInfraction}
                onDuplicate={onDuplicate}
                onEdit={onEdit}
                onRemove={onRemove}
              />
              <FormWrapper data-cy="infraction-form">
                <Result themes={control?.themes} />
                <FormButtons mode={mode} onCancel={onCancel} onValidate={onValidate} />
              </FormWrapper>
            </>
          )}

          {mode === 'ALL' && (
            <FormWrapper>
              <Target control={control} nbTarget={draftInfraction.nbTarget} />
              <Separator />
              <Result themes={control?.themes} />
              <FormButtons mode={mode} onCancel={onCancel} onValidate={onValidate} />
            </FormWrapper>
          )}
        </>
      ) : (
        <InfractionCard
          key={draftInfraction.id}
          canAddInfraction={canAddInfraction}
          control={control}
          endDateTimeUtc={endDateTimeUtc}
          infraction={draftInfraction}
          onDuplicate={duplicateInfraction => onDuplicate(duplicateInfraction)}
          onEdit={formMode => onEdit(formMode)}
          onRemove={onRemove}
          onRemoveResult={handleRemoveResult}
        />
      )}
    </>
  )
}
const Wrapper = styled.span`
  align-items: center;
  display: flex;
  gap: 4px;
`

const StyledTitle = styled.span`
  color: ${p => p.theme.color.slateGray};
`

const FormWrapper = styled.div`
  background-color: ${p => p.theme.color.cultured};
  border: 1px solid ${p => p.theme.color.gainsboro};
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
`

export const Separator = styled.div`
  border-bottom: 2px solid ${p => p.theme.color.gainsboro};
`
