import { OPENLAYERS_PROJECTION, WSG84_PROJECTION } from '@mtes-mct/monitor-ui'
import { Feature } from 'ol'
import { GeoJSON } from 'ol/format'

import type { Semaphore } from '../../../../domain/entities/semaphore'

export const getSemaphoreZoneFeature = (semaphore: Semaphore, layerName: string) => {
  const geoJSON = new GeoJSON()
  const geometry =
    geoJSON.readGeometry(semaphore.geom, {
      dataProjection: WSG84_PROJECTION,
      featureProjection: OPENLAYERS_PROJECTION
    }) ?? undefined

  const feature = new Feature({
    geometry
  })
  feature.setId(`${layerName}:${semaphore.id}`)
  feature.setProperties({
    base: semaphore.base,
    email: semaphore.email,
    id: semaphore.id,
    isHighlighted: false,
    isSelected: false,
    name: semaphore.name,
    overlayCoordinates: undefined,
    phoneNumber: semaphore.phoneNumber,
    unit: semaphore.unit,
    url: semaphore.url
  })

  return feature
}
