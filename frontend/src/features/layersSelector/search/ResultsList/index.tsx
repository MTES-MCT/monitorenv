import { LoadingIcon } from '@components/style'
import { closeMetadataPanel } from '@features/layersSelector/metadataPanel/slice'
import { SCALE_ORDER } from '@features/layersSelector/overlays'
import { useGetFilteredRegulatoryAreas } from '@features/RegulatoryArea/hooks/useGetFilteredRegulatoryAreas'
import { RegulatoryArea } from '@features/RegulatoryArea/types'
import { useGetFilteredVigilanceAreasQuery } from '@features/VigilanceArea/hooks/useGetFilteredVigilanceAreasQuery'
import {
  getIsLinkingAMPToVigilanceArea,
  getIsLinkingRegulatoryToVigilanceArea,
  getIsLinkingZonesToVigilanceArea
} from '@features/VigilanceArea/slice'
import { useMountTransition } from '@hooks/useMountTransition'
import { Checkbox, pluralize, THEME } from '@mtes-mct/monitor-ui'
import { layerSidebarActions } from 'domain/shared_slices/LayerSidebar'
import { groupBy } from 'lodash'
import React, { useMemo } from 'react'
import styled from 'styled-components'

import { AMPLayerGroup } from './AMPLayerGroup'
import { RegulatoryLayerGroup } from './RegulatoryLayerGroup'
import { VigilanceAreaLayer } from './VigilanceAreaLayer'
import { useGetAMPsQuery } from '../../../../api/ampsAPI'
import { useAppDispatch } from '../../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../../hooks/useAppSelector'
import { formatLayerName } from '../../../RegulatoryArea/utils'
import {
  setIsAmpSearchResultsVisible,
  setIsRegulatorySearchResultsVisible,
  setIsVigilanceAreaSearchResultsVisible
} from '../slice'

type ResultListProps = {
  searchedText: string
}

export function ResultList({ searchedText }: ResultListProps) {
  const dispatch = useAppDispatch()

  const ampsSearchResult = useAppSelector(state => state.layerSearch.ampsSearchResult)
  const isAmpSearchResultsVisible = useAppSelector(state => state.layerSearch.isAmpSearchResultsVisible)
  const areAmpsResultsOpen = useAppSelector(state => state.layerSidebar.areAmpsResultsOpen)

  const isRegulatorySearchResultsVisible = useAppSelector(state => state.layerSearch.isRegulatorySearchResultsVisible)
  const areRegulatoryResultsOpen = useAppSelector(state => state.layerSidebar.areRegulatoryResultsOpen)
  const isVigilanceAreaSearchResultsVisible = useAppSelector(
    state => state.layerSearch.isVigilanceAreaSearchResultsVisible
  )
  const areMyVigilanceAreasOpen = useAppSelector(state => state.layerSidebar.areMyVigilanceAreasOpen)

  const isLinkingRegulatoryToVigilanceArea = useAppSelector(state => getIsLinkingRegulatoryToVigilanceArea(state))
  const isLinkingAmpToVigilanceArea = useAppSelector(state => getIsLinkingAMPToVigilanceArea(state))
  const isLinkingZonesToVigilanceArea = useAppSelector(state => getIsLinkingZonesToVigilanceArea(state))

  const {
    isFetching: isFetchingRegulatoryAreas,
    isLoading: isLoadingRegulatoryAreas,
    regulatoryAreas: groupedRegulatoryAreas,
    totalCount
  } = useGetFilteredRegulatoryAreas()

  const { data: amps, isFetching: isFetchingAmps, isLoading: isLoadingAmps } = useGetAMPsQuery()
  const ampResultsByAMPName = useMemo(
    () =>
      groupBy(
        !ampsSearchResult && areAmpsResultsOpen ? amps?.ids : (ampsSearchResult ?? []),
        a => amps?.entities[a]?.name
      ),
    [ampsSearchResult, areAmpsResultsOpen, amps]
  )

  const sortedAmpResultsByName = useMemo(
    () =>
      Object.fromEntries(Object.entries(ampResultsByAMPName).sort(([nameA], [nameB]) => nameA.localeCompare(nameB))),
    [ampResultsByAMPName]
  )

  const totalAmps = ampsSearchResult?.length ?? amps?.ids?.length ?? 0

  const {
    isFetching: isFetchingVigilanceAreas,
    isLoading: isLoadingVigilanceAreas,
    vigilanceAreas
  } = useGetFilteredVigilanceAreasQuery()
  const vigilanceAreasResults = useMemo(() => vigilanceAreas?.ids ?? [], [vigilanceAreas])

  const sortedVigilanceAreasResultsByName = useMemo(
    () =>
      vigilanceAreasResults
        .map(id => vigilanceAreas?.entities[id])
        .filter(vigilanceArea => !!vigilanceArea)
        .sort((vigilanceAreaA, vigilanceAreaB) =>
          (vigilanceAreaA?.name ?? '').localeCompare(vigilanceAreaB?.name ?? '')
        ),
    [vigilanceAreasResults, vigilanceAreas]
  )

  const totalVigilanceAreas = vigilanceAreas?.ids.length ?? 0

  const toggleRegulatory = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isRegulatorySearchResultsVisible) {
      dispatch(setIsRegulatorySearchResultsVisible(true))
    }
    dispatch(closeMetadataPanel())
    dispatch(layerSidebarActions.toggleRegulatoryResults())
  }
  const toggleAMPs = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAmpSearchResultsVisible) {
      dispatch(setIsAmpSearchResultsVisible(true))
    }
    dispatch(closeMetadataPanel())
    dispatch(layerSidebarActions.toggleAmpResults())
  }

  const toggleVigilanceAreas = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isVigilanceAreaSearchResultsVisible) {
      dispatch(setIsVigilanceAreaSearchResultsVisible(true))
    }
    dispatch(closeMetadataPanel())
    dispatch(layerSidebarActions.toggleVigilanceAreaResults())
  }

  const toggleRegulatoryVisibility = (isChecked: boolean | undefined) => {
    dispatch(closeMetadataPanel())
    dispatch(setIsRegulatorySearchResultsVisible(!!isChecked))
    dispatch(layerSidebarActions.toggleRegulatoryResults(!!isChecked))
  }

  const toggleAMPVisibility = (isChecked: boolean | undefined) => {
    dispatch(closeMetadataPanel())
    dispatch(setIsAmpSearchResultsVisible(!!isChecked))
    dispatch(layerSidebarActions.toggleAmpResults(!!isChecked))
  }

  const toggleVigilanceAreaVisibility = (isChecked: boolean | undefined) => {
    dispatch(closeMetadataPanel())
    dispatch(setIsVigilanceAreaSearchResultsVisible(!!isChecked))
    dispatch(layerSidebarActions.toggleVigilanceAreaResults(!!isChecked))
  }

  const hasTransitionReg = useMountTransition(areRegulatoryResultsOpen, 500)
  const hasTransitionAmp = useMountTransition(areAmpsResultsOpen, 500)
  const hasTransitionVigilanceArea = useMountTransition(areMyVigilanceAreasOpen, 500)

  return (
    <List>
      {!isLinkingAmpToVigilanceArea && (
        <>
          <Header>
            <StyledCheckbox
              checked={isRegulatorySearchResultsVisible}
              label={
                <Title data-cy="regulatory-result-list-button" onClick={toggleRegulatory}>
                  ZONES RÉGLEMENTAIRES &nbsp;
                  {isLoadingRegulatoryAreas || isFetchingRegulatoryAreas ? (
                    <LoadingIcon $color={THEME.color.slateGray} $size={14} />
                  ) : (
                    <NumberOfResults>
                      ({totalCount} {pluralize('résultat', totalCount)})
                    </NumberOfResults>
                  )}
                </Title>
              }
              name="isRegulatorySearchResultsVisible"
              onChange={toggleRegulatoryVisibility}
            />
          </Header>
          {(hasTransitionReg || areRegulatoryResultsOpen) && (
            <SubList $isExpanded={areRegulatoryResultsOpen} data-cy="regulatory-result-list">
              {[...(groupedRegulatoryAreas ?? [])]
                .sort(
                  (a, b) =>
                    SCALE_ORDER.indexOf(b.group.scale ?? RegulatoryArea.Scale.CUSTOM) -
                    SCALE_ORDER.indexOf(a.group.scale ?? RegulatoryArea.Scale.CUSTOM)
                )
                .map(({ group, regulatoryAreas }) => (
                  <RegulatoryLayerGroup
                    key={group.id}
                    groupName={formatLayerName(group.layerName, group.location)}
                    layers={regulatoryAreas}
                    searchedText={searchedText}
                  />
                ))}
            </SubList>
          )}
        </>
      )}

      {!isLinkingRegulatoryToVigilanceArea && (
        <>
          <HeaderAMP>
            <StyledCheckbox
              checked={isAmpSearchResultsVisible}
              label={
                <Title data-cy="amp-results-list-button" onClick={toggleAMPs}>
                  ZONES AMP &nbsp;
                  {isLoadingAmps || isFetchingAmps ? (
                    <LoadingIcon $color={THEME.color.slateGray} $size={14} />
                  ) : (
                    <NumberOfResults>
                      ({totalAmps} {pluralize('résultat', totalAmps)})
                    </NumberOfResults>
                  )}
                </Title>
              }
              name="isAmpSearchResultsVisible"
              onChange={toggleAMPVisibility}
            />
          </HeaderAMP>
          {(hasTransitionAmp || areAmpsResultsOpen) && (
            <SubListAMP $isExpanded={hasTransitionAmp && areAmpsResultsOpen} data-cy="amp-result-list">
              {Object.entries(sortedAmpResultsByName).map(([ampName, ampIdsInGroup]) => (
                <AMPLayerGroup key={ampName} groupName={ampName} layerIds={ampIdsInGroup} searchedText={searchedText} />
              ))}
            </SubListAMP>
          )}
        </>
      )}

      {!isLinkingZonesToVigilanceArea && (
        <>
          <Header>
            <StyledCheckbox
              checked={isVigilanceAreaSearchResultsVisible}
              label={
                <Title data-cy="vigilance-area-results-list-button" onClick={toggleVigilanceAreas}>
                  ZONES DE VIGILANCE &nbsp;
                  {isLoadingVigilanceAreas || isFetchingVigilanceAreas ? (
                    <LoadingIcon $color={THEME.color.slateGray} $size={14} />
                  ) : (
                    <NumberOfResults>
                      ({totalVigilanceAreas} {pluralize('résultat', totalVigilanceAreas)})
                    </NumberOfResults>
                  )}
                </Title>
              }
              name="isVigilanceAreaSearchResultsVisible"
              onChange={toggleVigilanceAreaVisibility}
            />
          </Header>
          {(hasTransitionVigilanceArea || areMyVigilanceAreasOpen) && (
            <SubList
              $isExpanded={hasTransitionVigilanceArea && areMyVigilanceAreasOpen}
              data-cy="vigilance-area-result-list"
            >
              {sortedVigilanceAreasResultsByName?.map(vigilanceArea => (
                <VigilanceAreaLayer key={vigilanceArea.id} layer={vigilanceArea} searchedText={searchedText} />
              ))}
            </SubList>
          )}
        </>
      )}
    </List>
  )
}

const Header = styled.div`
  display: flex;
  text-align: left;
  font-weight: bold;
  cursor: pointer;
  height: 36px;
  color: ${p => p.theme.color.gunMetal};
  border-bottom: 1px solid ${p => p.theme.color.lightGray};
`
const Title = styled.div`
  padding: 2px 8px 8px 8px;
  font-weight: bold;
`

const StyledCheckbox = styled(Checkbox)`
  margin: 5px 0px 0px 8px;
`

const HeaderAMP = styled(Header)`
  background: ${p => p.theme.color.gainsboro};
`
const NumberOfResults = styled.span`
  color: ${p => p.theme.color.slateGray};
  font-weight: normal;
`
const SubList = styled.ul<{ $isExpanded: boolean }>`
  padding: 0;
  margin: 0;
  max-height: ${({ $isExpanded }) => ($isExpanded ? 'calc(50vh - 110px)' : 0)};
  transition: all 0.5s;
  overflow-y: auto;
  background: ${p => p.theme.color.white};
`
const SubListAMP = styled(SubList)`
  background: ${p => p.theme.color.gainsboro};
`
const List = styled.div`
  background: ${p => p.theme.color.white};
  border-radius: 0;
  max-height: 50vh;
  color: ${p => p.theme.color.slateGray};
  transition: 0.5s all;
  border-top: 2px solid ${p => p.theme.color.lightGray};
  overflow-y: hidden;
`
