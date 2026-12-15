import { convertToFeature } from 'domain/types/map'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { useEffect, useRef, type RefObject } from 'react'

import { reportingLinkStyle } from './style'
import { Layers } from '../../../../domain/entities/layers/constants'

import type { BaseMapChildrenProps } from '../../../map/BaseMap'
import type { VectorLayerWithName } from 'domain/types/layer'
import type { Feature } from 'ol'
import type { Geometry } from 'ol/geom'

export function HoveredSemaphoreLayer({ currentFeatureOver, map }: BaseMapChildrenProps) {
  const hoveredSemaphoreVectorSourceRef = useRef(new VectorSource()) as RefObject<VectorSource<Feature<Geometry>>>
  const hoveredSemaphoreVectorLayerRef = useRef(
    new VectorLayer({
      renderBuffer: 7,
      source: hoveredSemaphoreVectorSourceRef.current,
      style: reportingLinkStyle,
      zIndex: Layers.SEMAPHORES.zIndex
    })
  ) as RefObject<VectorLayerWithName>
  hoveredSemaphoreVectorLayerRef.current.name = Layers.SEMAPHORES.code

  useEffect(() => {
    if (map) {
      map.getLayers().push(hoveredSemaphoreVectorLayerRef.current)

      // eslint-disable-next-line react-hooks/exhaustive-deps
      return () => map.removeLayer(hoveredSemaphoreVectorLayerRef.current)
    }

    return () => {}
  }, [map])

  useEffect(() => {
    hoveredSemaphoreVectorSourceRef.current?.clear(true)
    const feature = convertToFeature(currentFeatureOver)
    if (feature && feature.getId()?.toString()?.includes(Layers.SEMAPHORES.code)) {
      hoveredSemaphoreVectorSourceRef.current?.addFeature(feature)
    }
  }, [currentFeatureOver])

  return null
}
