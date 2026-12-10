import { getInfractionSchema } from '@features/Mission/components/MissionForm/Schemas/Infraction'
import { infractionFactory } from '@features/Mission/Missions.helpers'
import { useAppDispatch } from '@hooks/useAppDispatch'
import { useAppSelector } from '@hooks/useAppSelector'
import { Accent, Button, Icon } from '@mtes-mct/monitor-ui'
import { Formik } from 'formik'
import { useMemo, useState } from 'react'
import styled from 'styled-components'

import { InfractionForm, type InfractionFormMode } from './InfractionForm/InfractionForm'
import { TargetTypeEnum } from '../../../../../../domain/entities/targetType'
import { getActiveMission, missionFormsActions } from '../../slice'

import type { EnvActionControl, NewInfraction } from '../../../../../../domain/entities/missions'

type InfractionFormProps = {
  control: EnvActionControl | undefined
  endDateTimeUtc: string | undefined
  onRemove: (index: number) => void
  onValidate: (index: number, infraction: NewInfraction) => void
}
export function InfractionsForm({ control, endDateTimeUtc, onRemove, onValidate }: InfractionFormProps) {
  const dispatch = useAppDispatch()

  const selectedMission = useAppSelector(state => getActiveMission(state.missionForms))
  const activeInfractionId = selectedMission?.activeAction?.activeInfractionId

  const [draft, setDraft] = useState<NewInfraction>()
  const [mode, setMode] = useState<InfractionFormMode>('ALL')

  const infractions = useMemo(
    () => (draft ? [...(control?.infractions ?? []), draft] : (control?.infractions ?? [])),
    [control?.infractions, draft]
  )

  const infractionIndex = infractions.findIndex(infraction => infraction.id === activeInfractionId)

  const numberOfInfractionTarget =
    infractions.reduce((sumNbTarget, infraction) => sumNbTarget + (infraction?.nbTarget ?? 0), 0) ?? 0

  const canAddInfraction =
    (control?.actionNumberOfControls ?? 0) > numberOfInfractionTarget &&
    ((control?.actionTargetType === TargetTypeEnum.VEHICLE && control?.vehicleType !== undefined) ||
      (control?.actionTargetType !== undefined && control?.actionTargetType !== TargetTypeEnum.VEHICLE))

  const handleAddInfraction = (base?: NewInfraction) => {
    const newInfraction = infractionFactory(base)
    setDraft(newInfraction)
    setMode('ALL')
    dispatch(missionFormsActions.setActiveInfractionId(newInfraction.id))
  }

  const closeForm = () => {
    setDraft(undefined)
    dispatch(missionFormsActions.setActiveInfractionId(undefined))
  }

  const handleEditInfraction = (id: string, formMode: InfractionFormMode) => {
    setDraft(undefined)
    setMode(formMode)
    dispatch(missionFormsActions.setActiveInfractionId(id))
  }

  function getNbTargetMax(actionNumberOfControls: number | undefined, currentInfractionId: string | undefined): number {
    const otherTargets = infractions
      .filter(infraction => infraction.id !== currentInfractionId)
      .reduce((sum, infraction) => sum + (infraction.nbTarget ?? 0), 0)

    return Math.max((actionNumberOfControls ?? 0) - otherTargets, 0)
  }

  const nbTargetMax = control?.actionNumberOfControls
    ? getNbTargetMax(control?.actionNumberOfControls, activeInfractionId)
    : undefined

  const schema = useMemo(() => getInfractionSchema(endDateTimeUtc, { nbTargetMax }), [endDateTimeUtc, nbTargetMax])

  if (!control) {
    return null
  }

  return (
    <div>
      <Header>
        <Title>Conclusion</Title>
      </Header>
      {infractions.length === 0 && (
        <AddInfraction
          $isLarge
          accent={Accent.SECONDARY}
          disabled={!canAddInfraction}
          Icon={Icon.Plus}
          onClick={() => handleAddInfraction()}
        >
          Ajouter une ou plusieurs cibles en infraction
        </AddInfraction>
      )}

      {infractions.length > 0 && (
        <InfractionsWrapper>
          <Wrapper>
            <Circle />
            <span>Contrôle(s) en infraction</span>
          </Wrapper>

          {infractions.map((infraction, index) => (
            <Formik
              key={infraction.id}
              enableReinitialize
              initialValues={infraction}
              onSubmit={item => {
                onValidate(index, item)
                closeForm()
              }}
              validationSchema={schema}
            >
              {({ handleSubmit, resetForm }) => (
                <InfractionForm
                  canAddInfraction={canAddInfraction}
                  control={control}
                  endDateTimeUtc={endDateTimeUtc}
                  isEditing={index === infractionIndex}
                  mode={mode}
                  onCancel={() => {
                    closeForm()
                    resetForm()
                  }}
                  onDuplicate={duplicateInfraction => handleAddInfraction(duplicateInfraction)}
                  onEdit={formMode => handleEditInfraction(infraction.id, formMode)}
                  onRemove={() => {
                    onRemove(index)
                    closeForm()
                  }}
                  onValidate={handleSubmit}
                />
              )}
            </Formik>
          ))}
          <AddInfraction
            accent={Accent.SECONDARY}
            disabled={!canAddInfraction}
            Icon={Icon.Plus}
            onClick={() => handleAddInfraction()}
          >
            Ajouter une ou plusieurs cibles en infraction
          </AddInfraction>
        </InfractionsWrapper>
      )}
    </div>
  )
}

const Header = styled.div`
  align-items: end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
`
const Title = styled.span`
  font-size: 13px;
  line-height: 22px;
  display: inline-block;
  color: ${p => p.theme.color.slateGray};
`
const InfractionsWrapper = styled.div`
  background-color: ${p => p.theme.color.white};
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  padding: 16px;
`
const AddInfraction = styled(Button)<{ $isLarge?: boolean }>`
  ${({ $isLarge }) => $isLarge && 'height: 96px;'}
  width: 100%;
`
const Wrapper = styled.span`
  align-items: center;
  display: flex;
  gap: 4px;
`
const Circle = styled.div`
  background-color: ${p => p.theme.color.maximumRed};
  border-radius: 50%;
  display: inline-block;
  height: 10px;
  width: 10px;
`
