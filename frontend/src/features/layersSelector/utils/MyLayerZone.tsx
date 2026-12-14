import { StyledTransparentButton } from '@components/style'
import { RegulatoryArea } from '@features/RegulatoryArea/types'
import {
  getIsLinkingAMPToVigilanceArea,
  getIsLinkingZonesToVigilanceArea,
  vigilanceAreaActions
} from '@features/VigilanceArea/slice'
import { useAppSelector } from '@hooks/useAppSelector'
import { Accent, Icon, IconButton, OPENLAYERS_PROJECTION, Size, THEME, WSG84_PROJECTION } from '@mtes-mct/monitor-ui'
import { transformExtent } from 'ol/proj'
import Projection from 'ol/proj/Projection'
import { useMemo } from 'react'
import styled from 'styled-components'

import { LayerLegend } from './LayerLegend.style'
import { LayerSelector } from './LayerSelector.style'
import { MonitorEnvLayers } from '../../../domain/entities/layers/constants'
import { setFitToExtent } from '../../../domain/shared_slices/Map'
import { useAppDispatch } from '../../../hooks/useAppDispatch'

type MyLayerZoneProps = {
  bbox: number[]
  displayedName: string
  hasGeomChangedRecently?: boolean
  hasMetadata: boolean
  hideLayer: () => void
  id: number
  isNew?: boolean
  isRecentlyUpdated?: boolean
  layerType: MonitorEnvLayers.REGULATORY_ENV | MonitorEnvLayers.AMP
  layerZoneIsShowed: boolean
  metadataIsShown?: boolean
  name: string
  plan?: string
  removeZone: () => void
  scale?: RegulatoryArea.Scale
  showLayer: () => void
  toggleZoneMetadata?: () => void
  type: string | number | undefined
}

export function MyLayerZone({
  bbox,
  displayedName,
  hasGeomChangedRecently,
  hasMetadata,
  hideLayer,
  id,
  isNew,
  isRecentlyUpdated,
  layerType,
  layerZoneIsShowed,
  metadataIsShown,
  name,
  plan,
  removeZone,
  scale,
  showLayer,
  toggleZoneMetadata,
  type
}: MyLayerZoneProps) {
  const dispatch = useAppDispatch()

  const regulatoryAreasLinkedToVigilanceAreaForm = useAppSelector(state => state.vigilanceArea.regulatoryAreasToAdd)
  const ampLinkedToVigilanceAreaForm = useAppSelector(state => state.vigilanceArea.ampToAdd)

  const isLinkingAMPToVigilanceArea = useAppSelector(state => getIsLinkingAMPToVigilanceArea(state))
  const isLinkingZonesToVigilanceArea = useAppSelector(state => getIsLinkingZonesToVigilanceArea(state))

  const isDisabled = useMemo(
    () =>
      layerType === MonitorEnvLayers.AMP
        ? ampLinkedToVigilanceAreaForm.includes(id)
        : regulatoryAreasLinkedToVigilanceAreaForm.includes(id),
    [ampLinkedToVigilanceAreaForm, id, layerType, regulatoryAreasLinkedToVigilanceAreaForm]
  )

  const zoomToLayerExtent = () => {
    const extent = transformExtent(
      bbox,
      new Projection({ code: WSG84_PROJECTION }),
      new Projection({ code: OPENLAYERS_PROJECTION })
    )
    if (!layerZoneIsShowed) {
      showLayer()
    }
    dispatch(setFitToExtent(extent))
  }

  const handleClickOnLayerName = () => {
    if (layerZoneIsShowed) {
      zoomToLayerExtent()
    }
  }

  const toggleLayerDisplay = () => {
    if (layerZoneIsShowed) {
      hideLayer()
    } else {
      zoomToLayerExtent()
      showLayer()
    }
  }

  const addZoneToVigilanceArea = e => {
    e.stopPropagation()

    if (isLinkingAMPToVigilanceArea) {
      dispatch(vigilanceAreaActions.addAmpIdsToVigilanceArea([id]))

      return
    }
    dispatch(vigilanceAreaActions.addRegulatoryAreasToVigilanceArea([id]))
  }

  return (
    <LayerSelector.Layer
      $isNew={isNew}
      $isRecentlyUpdated={isRecentlyUpdated || hasGeomChangedRecently}
      $metadataIsShown={metadataIsShown}
    >
      <StyledTransparentButton onClick={handleClickOnLayerName}>
        <LayerLegend layerType={layerType} legendKey={name} plan={plan} scale={scale} type={type} />
        <LayerSelector.Name data-cy={`my-zone-${displayedName}`} title={displayedName}>
          {displayedName}
        </LayerSelector.Name>
      </StyledTransparentButton>
      <LayerSelector.IconGroup>
        {isLinkingZonesToVigilanceArea ? (
          <PaddedIconButton
            accent={Accent.TERTIARY}
            disabled={isDisabled}
            Icon={Icon.Plus}
            onClick={addZoneToVigilanceArea}
            title="Ajouter la zone à la zone de vigilance"
          />
        ) : (
          <>
            {hasMetadata && (
              <IconButton
                accent={Accent.TERTIARY}
                color={metadataIsShown ? THEME.color.charcoal : THEME.color.lightGray}
                Icon={Icon.Summary}
                iconSize={20}
                onClick={toggleZoneMetadata}
                size={Size.SMALL}
                title={metadataIsShown ? 'Fermer la réglementation' : 'Afficher la réglementation'}
              />
            )}

            <IconButton
              accent={Accent.TERTIARY}
              color={layerZoneIsShowed ? THEME.color.charcoal : THEME.color.lightGray}
              Icon={Icon.Display}
              onClick={toggleLayerDisplay}
              title={layerZoneIsShowed ? 'Cacher la zone' : 'Afficher la zone'}
            />

            <PaddedIconButton
              accent={Accent.TERTIARY}
              color={THEME.color.slateGray}
              Icon={Icon.Close}
              onClick={removeZone}
              size={Size.SMALL}
              title="Supprimer la zone de ma sélection"
            />
          </>
        )}
      </LayerSelector.IconGroup>
    </LayerSelector.Layer>
  )
}

const PaddedIconButton = styled(IconButton)`
  margin-right: 8px;
`
