import { Separator } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/InfractionForm'
import { NatinfSelector } from '@features/Mission/components/MissionForm/ActionForm/ControlForm/InfractionForm/Result/NatinfSelector'
import {
  Accent,
  Button,
  Checkbox,
  FormikCheckbox,
  FormikTextarea,
  FormikTextInput,
  Icon,
  Label
} from '@mtes-mct/monitor-ui'
import { getThemeAndSubthemeIds } from '@utils/getThemesAsOptions'
import { useFormikContext } from 'formik'
import styled from 'styled-components'

import { InfractionTypeEnum, type NewInfraction } from '../../../../../../../../domain/entities/missions'

import type { ThemeFromAPI } from '../../../../../../../../domain/entities/themes'

type ResultProps = {
  themes: ThemeFromAPI[] | undefined
}

export function Result({ themes }: ResultProps) {
  const { setFieldValue, values: draftInfraction } = useFormikContext<NewInfraction>()

  const onSelect = (value: InfractionTypeEnum) => {
    setFieldValue('infractionType', value)
  }

  return (
    <>
      <Container>
        <Label $isRequired>Résultat du contrôle</Label>
        <ButtonContainer>
          <BigStyledButton
            $hasError={!draftInfraction.infractionType}
            accent={Accent.SECONDARY}
            className={draftInfraction.infractionType === InfractionTypeEnum.WITHOUT_REPORT ? '_active' : ''}
            Icon={Icon.Warning}
            onClick={() => onSelect(InfractionTypeEnum.WITHOUT_REPORT)}
          >
            Rappel à la reg
          </BigStyledButton>
          <BigStyledButton
            $hasError={!draftInfraction.infractionType}
            accent={Accent.SECONDARY}
            className={draftInfraction.infractionType === 'WITH_REPORT' ? '_active' : ''}
            Icon={Icon.Justice}
            onClick={() => onSelect(InfractionTypeEnum.WITH_REPORT)}
          >
            Procédure
          </BigStyledButton>
          <BigStyledButton
            $hasError={!draftInfraction.infractionType}
            accent={Accent.SECONDARY}
            className={draftInfraction.infractionType === InfractionTypeEnum.WAITING ? '_active' : ''}
            Icon={Icon.Clock}
            onClick={() => onSelect(InfractionTypeEnum.WAITING)}
          >
            En attente
          </BigStyledButton>
        </ButtonContainer>
        {draftInfraction.infractionType === InfractionTypeEnum.WITH_REPORT && (
          <>
            <SubContainerWrapper style={{ flexDirection: 'row' }}>
              <SubContainer>
                <Label>Administrative</Label>
                <CheckboxesWrapper style={{ gridTemplateColumns: '1fr' }}>
                  <FormikCheckbox
                    isErrorMessageHidden
                    label="PV de contravention de grande voirie"
                    name="administrativeReport"
                  />
                  <FormikCheckbox
                    isErrorMessageHidden
                    label="Rapport de manquement administratif"
                    name="administrativeBreachReport"
                  />
                  <FormikCheckbox
                    isErrorMessageHidden
                    label="Autre procédure administrative"
                    name="otherAdministrativeReport"
                  />
                  {draftInfraction.otherAdministrativeReport && (
                    <FormikTextInput
                      isErrorMessageHidden
                      isLabelHidden
                      isRequired
                      label="Nom de la procédure administrative"
                      name="otherAdministrativeReportName"
                      placeholder="Nom de la procédure"
                    />
                  )}
                </CheckboxesWrapper>
              </SubContainer>
              <SubContainer>
                <Label>Judiciaire</Label>
                <CheckboxesWrapper style={{ gridTemplateColumns: '1fr' }}>
                  <FormikCheckbox isErrorMessageHidden label="PV de constatation d'infraction" name="offenseReport" />
                  <FormikCheckbox isErrorMessageHidden label="Autre PV (type article 40)" name="otherReport" />
                  {draftInfraction.otherReport && (
                    <FormikTextInput
                      isErrorMessageHidden
                      isLabelHidden
                      isRequired
                      label="Nom de la procédure judiciaire"
                      name="otherReportName"
                      placeholder="Nom de la procédure"
                    />
                  )}

                  <Separator />
                  <FormikCheckbox
                    disabled={!draftInfraction.offenseReport && !draftInfraction.otherReport}
                    isErrorMessageHidden
                    label="Appréhension ou saisie"
                    name="seizure"
                  />
                  {draftInfraction.seizure && (
                    <FormikTextInput
                      isLabelHidden
                      label="Objet appréhendé / saisi"
                      name="seizedItem"
                      placeholder="Objet appréhendé / saisi"
                    />
                  )}
                </CheckboxesWrapper>
              </SubContainer>
            </SubContainerWrapper>

            <SubContainer>
              <Label>Suites de la procédure</Label>
              <CheckboxesWrapper style={{ flexDirection: 'row' }}>
                <Checkbox
                  checked={draftInfraction.formalNotice}
                  isErrorMessageHidden
                  label="Mise en demeure"
                  name="formalNotice"
                  onChange={isChecked => {
                    setFieldValue('formalNotice', !!isChecked)
                    setFieldValue('administrativeBreachReport', !!isChecked)
                  }}
                />
                <FormikCheckbox isErrorMessageHidden label="Amende forfaitaire" name="fixedFine" />
                <FormikCheckbox isErrorMessageHidden label="Jugement au tribunal" name="judgment" />
                <FormikCheckbox isErrorMessageHidden label="Sanction administrative" name="administrativeSanction" />
                <FormikCheckbox
                  isErrorMessageHidden
                  label="Alternatives aux poursuites"
                  name="alternativeToProsecution"
                />
                <FormikCheckbox isErrorMessageHidden label="Régularisation" name="regularization" />
              </CheckboxesWrapper>
            </SubContainer>
          </>
        )}
      </Container>
      <Separator />
      <NatinfSelector
        isRequired={draftInfraction.infractionType !== InfractionTypeEnum.WAITING}
        themesIds={getThemeAndSubthemeIds(themes)}
      />
      <Separator />
      <FormikTextarea label="Observations" name="observations" />
    </>
  )
}

const ButtonContainer = styled.div`
  display: flex;
  gap: 8px;
`

const BigStyledButton = styled(Button)<{ $hasError: boolean }>`
  background-color: ${p => p.theme.color.white};
  color: ${p => p.theme.color.slateGray} !important;
  &._active {
    color: ${p => p.theme.color.gunMetal} !important;
  }
  ${p => p.$hasError && `border: 1px solid ${p.theme.color.maximumRed};`}
  > .Element-IconBox {
    margin: 0;
  }
  display: flex;
  flex-direction: column;
  flex: 1;
  font-weight: 500;
  gap: 4px;
  height: 66px;
`

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0;
`

const SubContainer = styled(Container)`
  background-color: ${p => p.theme.color.white};
  flex-direction: column;
  flex: 1;
  padding: 12px;
`

const SubContainerWrapper = styled(SubContainer)`
  background-color: transparent;
  padding: 0;
`

const CheckboxesWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  justify-content: space-around;
`
