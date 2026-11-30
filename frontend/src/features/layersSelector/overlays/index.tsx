import { getHoveredItems } from '@features/map/utils'
import { RegulatoryArea } from '@features/RegulatoryArea/types'
import { getIsLinkingZonesToVigilanceArea } from '@features/VigilanceArea/slice'
import { VigilanceArea } from '@features/VigilanceArea/types'
import { useAppSelector, useShallowEqualSelector } from '@hooks/useAppSelector'
import { useHasMapInteraction } from '@hooks/useHasMapInteraction'
import { Layers, type RegulatoryOrAMPOrViglanceAreaLayerType } from 'domain/entities/layers/constants'
import { useMemo } from 'react'
import { createPortal } from 'react-dom'

import { HoveredOverlay } from './HoveredOverlay'
import { PinnedOverlay } from './PinnedOverlay'
import { OverlayPositionOnCoordinates } from '../../map/overlays/OverlayPositionOnCoordinate'

import type { AMPProperties } from '../../../domain/entities/AMPs'
import type { OverlayItem } from '../../../domain/types/map'
import type { BaseMapChildrenProps } from '@features/map/BaseMap'

export const FEATURE_ID = 'AreaIconFeature'

export const SCALE_ORDER = [
  RegulatoryArea.Scale.CUSTOM,
  RegulatoryArea.Scale.PARC_AND_RESERVE,
  RegulatoryArea.Scale.REGIONAL,
  RegulatoryArea.Scale.NATIONAL
]

export function LayersOverlay({ currentFeatureListOver, map, pixel }: BaseMapChildrenProps) {
  const { layerOverlayCoordinates, layerOverlayIsOpen, layerOverlayItems } = useShallowEqualSelector(state => ({
    layerOverlayCoordinates: state.layersMetadata.layerOverlayCoordinates,
    layerOverlayIsOpen: state.layersMetadata.layerOverlayIsOpen,
    layerOverlayItems: state.layersMetadata.layerOverlayItems
  }))

  const hasMapListener = useHasMapInteraction()

  const isLinkingZonesToVigilanceArea = useAppSelector(state => getIsLinkingZonesToVigilanceArea(state))

  const hoveredItems = useMemo(
    () => getHoveredItems(currentFeatureListOver, isLinkingZonesToVigilanceArea),
    [currentFeatureListOver, isLinkingZonesToVigilanceArea]
  )

  const isHoveredOverlayVisible =
    !layerOverlayIsOpen && !hasMapListener && hoveredItems && hoveredItems.length > 0 && pixel

  const getScaleIndex = (
    layer: OverlayItem<
      RegulatoryOrAMPOrViglanceAreaLayerType,
      AMPProperties | RegulatoryArea.RegulatoryAreaTilesProperties | VigilanceArea.VigilanceAreaProperties
    >
  ) => ('scale' in layer.properties ? SCALE_ORDER.indexOf(layer.properties.scale ?? RegulatoryArea.Scale.CUSTOM) : -1)

  const sortedLayerOverlayItems = [...layerOverlayItems].sort((a, b) => getScaleIndex(a) - getScaleIndex(b))

  const sortedHoveredOverlayItems = [...(hoveredItems ?? [])].sort((a, b) => getScaleIndex(a) - getScaleIndex(b))

  return (
    <>
      <OverlayPositionOnCoordinates
        coordinates={layerOverlayCoordinates}
        layerOverlayIsOpen={layerOverlayIsOpen}
        map={map}
        name={`${Layers.AREA_ICON}:${FEATURE_ID}`}
      >
        {layerOverlayIsOpen && <PinnedOverlay items={sortedLayerOverlayItems} />}
      </OverlayPositionOnCoordinates>
      {createPortal(
        <HoveredOverlay isVisible={!!isHoveredOverlayVisible} items={sortedHoveredOverlayItems} pixel={pixel} />,
        document.body
      )}
    </>
  )
}
