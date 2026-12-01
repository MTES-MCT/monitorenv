import { useGetLayerNamesQuery } from '@api/regulatoryAreasAPI'
import { CancelEditDialog } from '@components/Dialog/CancelEditDialog'
import { Bold } from '@components/style'
import { Tooltip } from '@components/Tooltip'
import { BACK_OFFICE_MENU_PATH, BackOfficeMenuKey } from '@features/BackOffice/components/BackofficeMenu/constants'
import { ResetButton } from '@features/commonComponents/ResetButton'
import { toPropagatedValues } from '@features/RegulatoryArea/propagatedValues'
import { SubTitle } from '@features/RegulatoryArea/style'
import { RegulatoryArea } from '@features/RegulatoryArea/types'
import { Checkbox, CustomSearch, FormikTextInput, Icon, Label, LinkButton, Select, THEME } from '@mtes-mct/monitor-ui'
import { getTitle } from 'domain/entities/layers/utils'
import { useFormikContext } from 'formik'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import styled from 'styled-components'

import { FieldsListFromGroup } from './FieldsListFromGroup'
import { formatLayerName } from '../../utils'
import { InheritableTextarea } from './InheritsFields/InheritableTextarea'
import { InheritableThemesOrTags } from './InheritsFields/InheritableThemesOrTags'

export function Identification({
  isEditing,
  onSelectGroup
}: {
  isEditing: boolean
  onSelectGroup: (id: number | undefined) => void
}) {
  const navigate = useNavigate()
  const { dirty, errors, setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaFormValues>()
  const { data: layerNames } = useGetLayerNamesQuery()

  const [isModifyingLayerName, setIsModifyingLayerName] = useState(false)
  const [isCancelEditDialogOpen, setIsCancelEditDialogOpen] = useState(false)

  const layerNameOptions = useMemo(() => {
    const formattedLayerNames = (layerNames ?? [])
      ?.filter(regulatoryArea => regulatoryArea.group.layerName && regulatoryArea.group.layerName.trim() !== '')
      .map(regulatoryArea => {
        const formattedLayerName = formatLayerName(regulatoryArea.group.layerName, regulatoryArea.group.location)

        return {
          label: getTitle(formattedLayerName),
          value: regulatoryArea.group.id
        }
      })

    return formattedLayerNames.sort((a, b) => a.label.localeCompare(b.label))
  }, [layerNames])

  const selectedGroupId = useMemo(
    () =>
      layerNames?.find(
        groupWithTotal =>
          groupWithTotal.group.layerName === values.layerName && groupWithTotal.group.location === values.location
      )?.group.id,
    [layerNames, values.layerName, values.location]
  )

  useEffect(() => {
    onSelectGroup(selectedGroupId)
  }, [selectedGroupId, onSelectGroup])

  /** Fields of the group that the regulatory area can display in addition to its own values */
  const propagatedFields = useMemo(
    () => layerNames?.find(({ group }) => group.id === selectedGroupId)?.group.propagatedFields ?? [],
    [layerNames, selectedGroupId]
  )

  const setControlPlan = (controlPlan: RegulatoryArea.RegulatoryAreaControlPlan, isChecked: boolean) => {
    const currentControlPlans = values?.plan && values.plan.length > 0 ? values.plan.split(',') : []
    let updatedControlPlans: string[] = []
    if (isChecked) {
      updatedControlPlans = [...currentControlPlans, controlPlan]
    } else {
      updatedControlPlans = currentControlPlans.filter(plan => plan !== controlPlan)
    }
    const updatedControlPlansString = updatedControlPlans.length > 0 ? updatedControlPlans.join(',') : undefined
    setFieldValue('plan', updatedControlPlansString)
  }

  const createNewGroup = () => {
    navigate(`/backoffice${BACK_OFFICE_MENU_PATH[BackOfficeMenuKey.REGULATORY_AREA_GROUP]}/new`)
  }

  const layerNameCustomSearch = new CustomSearch(layerNameOptions ?? [], ['label'], {
    isStrict: true
  })

  const changeGroup = () => {
    setIsModifyingLayerName(true)
  }

  const goToGroup = () => {
    const groupId = layerNames?.find(
      group => group.group.layerName === values.layerName && group.group.location === values.location
    )?.group.id
    navigate(`/backoffice${BACK_OFFICE_MENU_PATH[BackOfficeMenuKey.REGULATORY_AREA_GROUP]}/${groupId}`)
  }

  const modifyGroup = () => {
    if (dirty) {
      setIsCancelEditDialogOpen(true)
    } else {
      goToGroup()
    }
  }

  const onChangeLayerName = (nextValue?: number | undefined) => {
    const groupFound = layerNames?.find(groupWithTotal => groupWithTotal.group.id === nextValue)?.group
    setFieldValue('layerName', groupFound?.layerName)
    setFieldValue('location', groupFound?.location)
    // The regulatory area joins the group: it displays all the values propagated by the group
    setFieldValue('inheritedFields', groupFound?.propagatedFields ?? [])
    setFieldValue('detachedFields', [])
    setFieldValue('groupValues', toPropagatedValues(groupFound))
    setIsModifyingLayerName(false)
  }

  return (
    <>
      {isCancelEditDialogOpen && (
        <CancelEditDialog
          onCancel={() => setIsCancelEditDialogOpen(false)}
          onConfirm={goToGroup}
          text={
            <>
              <p>Vous êtes en train d&apos;abandonner</p>
              <Bold>{`${isEditing ? "l'édition" : 'la création'} de la zone réglementaire.`}</Bold>
            </>
          }
        />
      )}
      <SubTitle>IDENTIFICATION DE LA ZONE RÉGLEMENTAIRE</SubTitle>
      {propagatedFields.length > 0 && <FieldsListFromGroup propagatedFields={propagatedFields} />}
      <FieldsWrapper>
        <FieldWithTooltip>
          {values.layerName && !isModifyingLayerName ? (
            <>
              <div>
                <Label>Groupe de réglementation</Label>
                <span>{getTitle(formatLayerName(values.layerName, values.location))}</span>
              </div>
              <InlineButtons>
                <ResetButton label="Changer la zone de groupe" onClick={changeGroup} />
                <LinkButton Icon={Icon.EditUnbordered} onClick={modifyGroup}>
                  Modifier info. du groupe
                </LinkButton>
              </InlineButtons>
            </>
          ) : (
            <>
              <Select
                key={layerNameOptions.length}
                customSearch={layerNameCustomSearch}
                data-cy="group-select"
                error={errors.layerName}
                isErrorMessageHidden
                isRequired
                label="Groupe de réglementation"
                name="layerName"
                onChange={onChangeLayerName}
                options={layerNameOptions}
                renderExtraFooter={() => (
                  <ExtraFooterContainer onClick={createNewGroup} type="button">
                    <Icon.Plus />
                    Ajouter un nouveau groupe
                  </ExtraFooterContainer>
                )}
                style={{ flex: 1 }}
                value={selectedGroupId}
              />
              <Tooltip>Le nom du groupe doit permettre de connaître le lieu et le sujet de la réglementation.</Tooltip>
            </>
          )}
        </FieldWithTooltip>

        <FieldWithTooltip>
          <FormikTextInput
            isErrorMessageHidden
            isRequired
            label="Titre de la zone réglementaire"
            name="polyName"
            style={{ flex: 1 }}
          />
          <Tooltip>
            Le titre de la zone doit être le plus explicite possible que le rendre intelligible à tous, même à des
            utilisateurs non experts sur différents sujets (ex : biodiversité), tels que les utilisateurs de MonitorExt.
          </Tooltip>
        </FieldWithTooltip>
        <InlineFields>
          <Fields>
            <InheritableThemesOrTags
              addLabel="Ajouter des thématiques"
              error={errors.themes}
              field="THEMES"
              isRequired
              label="Thématiques et sous-thématiques"
            />
          </Fields>
          <Fields>
            <InheritableThemesOrTags
              addLabel="Ajouter des tags"
              error={errors.tags}
              field="TAGS"
              label="Tags et sous-tags"
            />
          </Fields>
        </InlineFields>
        <ResumeContainer>
          <InheritableTextarea addLabel="Ajouter un résumé" field="RESUME" label="Résumé" name="resume" rows={4} />
          <InformationMessage>
            Le résumé concerne tout ce qui n’est pas une période. Si la réglementation ne concerne que des périodes,
            alors le résumé n’est pas nécessaire.
          </InformationMessage>
        </ResumeContainer>
        <PeriodContainer>
          <Period>
            <Label>
              <StyledIcon color={THEME.color.mediumSeaGreen} size={10} />
              Période d&apos;autorisation
            </Label>
            <InheritableTextarea
              addLabel="Ajouter une période d’autorisation"
              field="AUTHORIZATION_PERIODS"
              isLabelHidden
              label="Période d'autorisation"
              name="authorizationPeriods"
              placeholder="Détail de la période d’autorisation"
            />
          </Period>
          <Period>
            <Label>
              <StyledIcon color={THEME.color.maximumRed} size={10} />
              Période d&apos;interdiction
            </Label>
            <InheritableTextarea
              addLabel="Ajouter une période d’interdiction"
              field="PROHIBITION_PERIODS"
              isLabelHidden
              label="Période d'interdiction"
              name="prohibitionPeriods"
              placeholder="Détail de la période d’interdiction"
            />
          </Period>
        </PeriodContainer>
        <div>
          <Label $isRequired>Plan de contrôle</Label>
          <ControlPlanContainer>
            <Checkbox
              checked={values?.plan?.includes(RegulatoryArea.RegulatoryAreaControlPlan.PIRC)}
              error={errors.plan}
              isErrorMessageHidden
              label={RegulatoryArea.RegulatoryAreaControlPlan.PIRC}
              name="PIRCType"
              onChange={isChecked => setControlPlan(RegulatoryArea.RegulatoryAreaControlPlan.PIRC, isChecked ?? false)}
            />
            <Checkbox
              checked={values?.plan?.includes(RegulatoryArea.RegulatoryAreaControlPlan.PSCEM)}
              error={errors.plan}
              isErrorMessageHidden
              label={RegulatoryArea.RegulatoryAreaControlPlan.PSCEM}
              name="PSCEMType"
              onChange={isChecked => setControlPlan(RegulatoryArea.RegulatoryAreaControlPlan.PSCEM, isChecked ?? false)}
            />
          </ControlPlanContainer>
        </div>
      </FieldsWrapper>
    </>
  )
}

const FieldsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 0;
`

const InlineFields = styled(Fields)`
  flex-direction: row;
  justify-content: space-between;
`

const InlineButtons = styled.div`
  display: flex;
  gap: 16px;
`

const FieldWithTooltip = styled(InlineFields)`
  align-items: end;
`

const ExtraFooterContainer = styled.button`
  align-items: center;
  background-color: ${p => p.theme.color.white};
  border-top: 1px solid ${p => p.theme.color.lightGray};
  display: flex;
  gap: 8px;
  padding: 8px;
`

const InformationMessage = styled.span`
  color: ${p => p.theme.color.slateGray};
  font-size: 13px;
  font-style: italic;
`

const ControlPlanContainer = styled.div`
  align-items: center;
  display: flex;
  gap: 24px;
`

const PeriodContainer = styled.div`
  display: flex;
  gap: 16px;
`

const Period = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
`

const StyledIcon = styled(Icon.CircleFilled)`
  margin-right: 8px;
`
const ResumeContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`
