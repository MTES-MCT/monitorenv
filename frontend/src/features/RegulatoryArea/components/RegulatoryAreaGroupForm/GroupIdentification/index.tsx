import { RegulatoryTagsFilter } from '@components/RegulatoryTagsFilter'
import { RegulatoryThemesFilter } from '@components/RegulatoryThemesFilter'
import { Bold } from '@components/style'
import { WysiwygField } from '@components/WysiwygField'
import { GroupValueOnlyMessage } from '@features/RegulatoryArea/components/RegulatoryAreaGroupForm/GroupValueOnlyMessage'
import { InformativeMessageForCopyData } from '@features/RegulatoryArea/components/RegulatoryAreaGroupForm/InformativeMessageForCopyData'
import { type Propagation, type RegulatoryAreaGroupFields } from '@features/RegulatoryArea/hooks/usePropagation'
import { getChangedPropagatedFields } from '@features/RegulatoryArea/hooks/usePropagation'
import { SubTitle } from '@features/RegulatoryArea/style'
import { Icon, Label, SingleTag, THEME } from '@mtes-mct/monitor-ui'
import { deleteTagTag } from '@utils/deleteTagTag'
import { deleteThemeTag } from '@utils/deleteThemeTag'
import { parseOptionsToTags } from '@utils/getTagsAsOptions'
import { parseOptionsToThemes } from '@utils/getThemesAsOptions'
import { useFormikContext } from 'formik'
import { useMemo } from 'react'
import styled from 'styled-components'

import type { RegulatoryArea } from '@features/RegulatoryArea/types'
import type { TagOption } from 'domain/entities/tags'
import type { ThemeOption } from 'domain/entities/themes'

type GroupIdentificationProps = {
  getRegulatoryAreasWithValue: (field: RegulatoryAreaGroupFields) => RegulatoryArea.RegulatoryAreaFromAPI[]
  isNew: boolean
  needsAnswer: (field: RegulatoryAreaGroupFields) => boolean
  propagation: Propagation
  setApplyToExistingAreas: (field: RegulatoryAreaGroupFields, applyToExistingAreas: boolean) => void
}

export function GroupIdentification({
  getRegulatoryAreasWithValue,
  isNew,
  needsAnswer,
  propagation,
  setApplyToExistingAreas
}: GroupIdentificationProps) {
  const { errors, initialValues, setFieldValue, values } = useFormikContext<RegulatoryArea.RegulatoryAreaGroupToApi>()
  const changedFields = getChangedPropagatedFields(values, initialValues)

  const isQuestionDisplayed = (field: RegulatoryAreaGroupFields) => !isNew && needsAnswer(field)

  const isGroupValueOnlyMessageDisplayed = (field: RegulatoryAreaGroupFields) =>
    !isNew &&
    initialValues.propagatedFields?.includes(field) &&
    changedFields.includes(field) &&
    !isQuestionDisplayed(field)

  const allThemesAndSubthemes = useMemo(
    () => values?.themes?.flatMap(theme => [...theme.subThemes, theme]),
    [values?.themes]
  )

  const allTagsAndSubtags = useMemo(() => values?.tags?.flatMap(tag => [...tag.subTags, tag]), [values?.tags])

  const setThemes = (nextThemes: ThemeOption[] | undefined = []) => {
    setFieldValue('themes', parseOptionsToThemes(nextThemes))
  }

  const setTags = (nextTags: TagOption[] | undefined = []) => {
    setFieldValue('tags', parseOptionsToTags(nextTags))
  }

  const withThemesAndTags = useMemo(
    () => propagation.THEMES?.enabled && propagation.TAGS?.enabled,
    [propagation.THEMES?.enabled, propagation.TAGS?.enabled]
  )
  const withPeriods = useMemo(
    () => propagation.AUTHORIZATION_PERIODS?.enabled || propagation.PROHIBITION_PERIODS?.enabled,
    [propagation.AUTHORIZATION_PERIODS?.enabled, propagation.PROHIBITION_PERIODS?.enabled]
  )

  return (
    <>
      <SubTitle>IDENTIFICATION DE LA ZONE RÉGLEMENTAIRE</SubTitle>

      {isQuestionDisplayed('THEMES') && (
        <InformativeMessageForCopyData
          activeButton={propagation.THEMES?.applyToExistingAreas}
          field="THEMES"
          onConfirm={() => setApplyToExistingAreas('THEMES', true)}
          onReject={() => setApplyToExistingAreas('THEMES', false)}
          regulatoryAreas={getRegulatoryAreasWithValue('THEMES')}
          text={
            <>
              Les <Bold>thématiques sélectionnées</Bold> doivent-elles remplacer celles des{' '}
              <Bold>réglementations actuelles du groupe&nbsp;?</Bold> Si oui, les thématiques déjà renseignées dans ces
              réglementations seront supprimées. Sinon, elles ne s’appliqueront qu’aux futures zones réglementaires
              ajoutées au groupe.
            </>
          }
          title="Thématiques"
        />
      )}
      {isQuestionDisplayed('TAGS') && (
        <InformativeMessageForCopyData
          activeButton={propagation.TAGS?.applyToExistingAreas}
          field="TAGS"
          onConfirm={() => setApplyToExistingAreas('TAGS', true)}
          onReject={() => setApplyToExistingAreas('TAGS', false)}
          regulatoryAreas={getRegulatoryAreasWithValue('TAGS')}
          text={
            <>
              Les <Bold>tags sélectionnés</Bold> doivent-ils remplacer ceux des{' '}
              <Bold>réglementations actuelles du groupe&nbsp;?</Bold> Si oui, les tags déjà renseignés dans ces
              réglementations seront supprimés. Sinon, ils ne s’appliqueront qu’aux futures zones réglementaires
              ajoutées au groupe.
            </>
          }
          title="Tags"
        />
      )}
      {(propagation.THEMES?.enabled || propagation.TAGS?.enabled) && (
        <GenericContainer>
          <Fields $withTwoColumns={withThemesAndTags}>
            {propagation.THEMES?.enabled && (
              <ThemeOrTagContainer $withTwoColumns={withThemesAndTags}>
                <RegulatoryThemesFilter
                  error={errors.themes}
                  isErrorMessageHidden
                  isLabelHidden={false}
                  isRequired
                  isTransparent={false}
                  label="Thématiques et sous-thématiques"
                  onChange={setThemes}
                  value={values?.themes ?? []}
                />
                {allThemesAndSubthemes && (
                  <SmallInlineFields>
                    {allThemesAndSubthemes?.map(theme => (
                      <SingleTag
                        key={theme.id}
                        onDelete={() => {
                          const updatedTags = deleteThemeTag(values?.themes ?? [], theme)
                          setFieldValue('themes', updatedTags)
                        }}
                      >
                        {theme.name}
                      </SingleTag>
                    ))}
                  </SmallInlineFields>
                )}
              </ThemeOrTagContainer>
            )}
            {propagation.TAGS?.enabled && (
              <ThemeOrTagContainer $withTwoColumns={withThemesAndTags}>
                <RegulatoryTagsFilter
                  error={errors.tags}
                  isErrorMessageHidden
                  isLabelHidden={false}
                  isRequired
                  isTransparent={false}
                  label="Tags et sous-tags"
                  onChange={setTags}
                  value={values?.tags ?? []}
                />
                {allTagsAndSubtags && (
                  <SmallInlineFields>
                    {allTagsAndSubtags?.map(tag => (
                      <SingleTag
                        key={tag.id}
                        onDelete={() => {
                          const updatedTags = deleteTagTag(values?.tags ?? [], tag)
                          setFieldValue('tags', updatedTags)
                        }}
                      >
                        {tag.name}
                      </SingleTag>
                    ))}
                  </SmallInlineFields>
                )}
              </ThemeOrTagContainer>
            )}
          </Fields>
          {(isGroupValueOnlyMessageDisplayed('THEMES') || isGroupValueOnlyMessageDisplayed('TAGS')) && (
            <GroupValueOnlyMessage />
          )}
        </GenericContainer>
      )}
      {propagation.RESUME?.enabled && (
        <>
          {isQuestionDisplayed('RESUME') && (
            <InformativeMessageForCopyData
              activeButton={propagation.RESUME?.applyToExistingAreas}
              field="RESUME"
              onConfirm={() => setApplyToExistingAreas('RESUME', true)}
              onReject={() => setApplyToExistingAreas('RESUME', false)}
              regulatoryAreas={getRegulatoryAreasWithValue('RESUME')}
              text={
                <>
                  Le <Bold>résumé saisi</Bold> doit-il remplacer celui des{' '}
                  <Bold>réglementations actuelles du groupe&nbsp;?</Bold> Si oui, le résumé déjà renseigné dans ces
                  réglementations sera supprimé. Sinon, il ne s’appliquera qu’aux futures zones réglementaires ajoutées
                  au groupe.
                </>
              }
              title="Résumé"
            />
          )}
          <div>
            <WysiwygField
              error={errors.resume}
              label="Résumé"
              name="resume"
              onChange={value => setFieldValue('resume', value)}
              placeholder="Résumé"
              value={values?.resume}
            />
            <InformationMessage>
              Le résumé concerne tout ce qui n’est pas une période. Si la réglementation ne concerne que des périodes,
              alors le résumé n’est pas nécessaire.
            </InformationMessage>
            {isGroupValueOnlyMessageDisplayed('RESUME') && <GroupValueOnlyMessage />}
          </div>
        </>
      )}
      {withPeriods && (
        <GenericContainer>
          {isQuestionDisplayed('AUTHORIZATION_PERIODS') && (
            <InformativeMessageForCopyData
              field="AUTHORIZATION_PERIODS"
              onConfirm={() => setApplyToExistingAreas('AUTHORIZATION_PERIODS', true)}
              onReject={() => setApplyToExistingAreas('AUTHORIZATION_PERIODS', false)}
              regulatoryAreas={getRegulatoryAreasWithValue('AUTHORIZATION_PERIODS')}
              text={
                <>
                  La <Bold>période d&apos;autorisation saisie</Bold> doit-elle remplacer celle des{' '}
                  <Bold>réglementations actuelles du groupe&nbsp;?</Bold> Si oui, la période d&apos;autorisation déjà
                  renseignée dans ces réglementations sera supprimée. Sinon, elle ne s’appliquera qu’aux futures zones
                  réglementaires ajoutées au groupe.
                </>
              }
              title="Période d'autorisation"
            />
          )}
          {isQuestionDisplayed('PROHIBITION_PERIODS') && (
            <InformativeMessageForCopyData
              activeButton={propagation.PROHIBITION_PERIODS?.applyToExistingAreas}
              field="PROHIBITION_PERIODS"
              onConfirm={() => setApplyToExistingAreas('PROHIBITION_PERIODS', true)}
              onReject={() => setApplyToExistingAreas('PROHIBITION_PERIODS', false)}
              regulatoryAreas={getRegulatoryAreasWithValue('PROHIBITION_PERIODS')}
              text={
                <>
                  La <Bold>période d&apos;interdiction saisie</Bold> doit-elle remplacer celle des{' '}
                  <Bold>réglementations actuelles du groupe&nbsp;?</Bold> Si oui, la période d&apos;interdiction déjà
                  renseignée dans ces réglementations sera supprimée. Sinon, elle ne s’appliquera qu’aux futures zones
                  réglementaires ajoutées au groupe.
                </>
              }
              title="Période d'interdiction"
            />
          )}
          <PeriodContainer>
            {propagation.AUTHORIZATION_PERIODS?.enabled && (
              <Period>
                <Label $isRequired>
                  <StyledIcon color={THEME.color.mediumSeaGreen} size={10} />
                  Période d&apos;autorisation
                </Label>
                <WysiwygField
                  error={errors.authorizationPeriods}
                  name="authorizationPeriods"
                  onChange={value => setFieldValue('authorizationPeriods', value)}
                  placeholder="Détail de la période d’autorisation"
                  value={values?.authorizationPeriods}
                />
              </Period>
            )}
            {propagation.PROHIBITION_PERIODS?.enabled && (
              <Period>
                <Label $isRequired>
                  <StyledIcon color={THEME.color.maximumRed} size={10} />
                  Période d&apos;interdiction
                </Label>
                <WysiwygField
                  error={errors.prohibitionPeriods}
                  name="prohibitionPeriods"
                  onChange={value => setFieldValue('prohibitionPeriods', value)}
                  placeholder="Détail de la période d’interdiction"
                  value={values?.prohibitionPeriods}
                />
              </Period>
            )}
          </PeriodContainer>
          {(isGroupValueOnlyMessageDisplayed('PROHIBITION_PERIODS') ||
            isGroupValueOnlyMessageDisplayed('AUTHORIZATION_PERIODS')) && <GroupValueOnlyMessage />}
        </GenericContainer>
      )}
    </>
  )
}

const Fields = styled.div<{ $withTwoColumns?: boolean }>`
  display: flex;
  gap: 8px;
  flex: 1;
  flex-direction: ${props => (props.$withTwoColumns ? 'row' : 'column')};
`

const ThemeOrTagContainer = styled.div<{ $withTwoColumns?: boolean }>`
  display: flex;
  flex-basis: ${props => (props.$withTwoColumns ? '50%' : '100%')};
  flex-direction: column;
  gap: 8px;
  max-width: ${props => (props.$withTwoColumns ? '50%' : '100%')};
`

const SmallInlineFields = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: start;
`

const InformationMessage = styled.div`
  color: ${p => p.theme.color.slateGray};
  font-size: 13px;
  font-style: italic;
  margin-bottom: 8px;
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
const GenericContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`
