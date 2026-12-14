import { RegulatoryArea } from '@features/RegulatoryArea/types'
import { THEME } from '@mtes-mct/monitor-ui'
import { getRegulatoryAreaTitle } from '@utils/getRegulatoryAreaTitle'
import { getCenter } from 'ol/extent'
import { Point } from 'ol/geom'
import { Style } from 'ol/style'
import Fill from 'ol/style/Fill'
import Stroke from 'ol/style/Stroke'
import Text from 'ol/style/Text'

import { Layers } from '../../../../domain/entities/layers/constants'
import { getColorWithAlpha, stringToColorInGroup } from '../../../../utils/utils'

import type { IsolatedLayerType } from '../../../../domain/shared_slices/Map'
import type { FeatureLike } from 'ol/Feature'

const blueMarine = '#7B9FCC'
const darkPeriwinkle = '#767AB2'

const getStroke = (color: string, width: number) => new Stroke({ color, width })

const getLabel = (text: string, { fontSize = 12, overflow = false } = {}) =>
  new Text({
    fill: new Fill({ color: THEME.color.gunMetal }),
    font: `${fontSize}px Marianne`,
    overflow,
    stroke: getStroke(getColorWithAlpha(THEME.color.white, 0.9), 2),
    text
  })

const getFieldValue = (feature: FeatureLike, key: string | undefined) => (key ? `${feature.get(key) ?? ''}` : '')

const getCenteredLabelStyle = (text: Text) =>
  new Style({
    geometry: feature => {
      const extent = feature.getGeometry()?.getExtent()

      return extent && new Point(getCenter(extent))
    },
    text
  })

const getSubZoneStyle = (subZoneFieldKey: string | undefined) => (feature: FeatureLike) =>
  new Style({
    stroke: getStroke(darkPeriwinkle, 1),
    text: getLabel(getFieldValue(feature, subZoneFieldKey))
  })

export const getAdministrativeLayersStyle = (code: string) => {
  switch (code) {
    case Layers.FAO.code:
      return (feature: FeatureLike) =>
        new Style({
          stroke: getStroke(darkPeriwinkle, 1),
          text: getLabel(Layers.FAO.getZoneName?.(feature) ?? '', { overflow: true })
        })
    case Layers.AEM.code:
      return getSubZoneStyle(Layers.AEM.subZoneFieldKey)
    case Layers.EEZ.code:
      return getSubZoneStyle(Layers.EEZ.subZoneFieldKey)
    case Layers.MARPOL.code:
      return getSubZoneStyle(Layers.MARPOL.subZoneFieldKey)
    case Layers.THREE_HUNDRED_METERS.code:
    case Layers.THREE_MILES.code:
    case Layers.SIX_MILES.code:
    case Layers.TWELVE_MILES.code:
      return () => new Style({ stroke: getStroke(darkPeriwinkle, 2) })
    case Layers.FACADES.code:
      return (feature: FeatureLike) =>
        new Style({
          stroke: getStroke(darkPeriwinkle, 2),
          text: getLabel(getFieldValue(feature, Layers.FACADES.zoneFieldKey))
        })
    case Layers.DEPARTMENTS.code:
      return (feature: FeatureLike) => [
        new Style({ stroke: getStroke(darkPeriwinkle, 2) }),
        getCenteredLabelStyle(
          getLabel(getFieldValue(feature, Layers.DEPARTMENTS.zoneFieldKey), { fontSize: 16, overflow: true })
        )
      ]
    case Layers.COASTAL_CITIES.code:
      return (feature: FeatureLike) => [
        new Style({ stroke: getStroke(darkPeriwinkle, 2) }),
        getCenteredLabelStyle(getLabel(getFieldValue(feature, Layers.COASTAL_CITIES.zoneFieldKey), { overflow: true }))
      ]
    case Layers.SALTWATER_LIMIT_AREAS.code:
    case Layers.TRANSVERSAL_SEA_LIMIT_AREAS.code:
      return () => new Style({ stroke: getStroke(getColorWithAlpha(THEME.color.maximumRed, 0.6), 4) })
    case Layers.TERRITORIAL_SEAS.code:
      return () =>
        new Style({
          fill: new Fill({ color: getColorWithAlpha(darkPeriwinkle, 0.25) }),
          stroke: getStroke(darkPeriwinkle, 2)
        })
    case Layers.COMPETENCE_CROSS_AREA.code:
      return (feature: FeatureLike) => [
        new Style({
          fill: new Fill({ color: getColorWithAlpha(darkPeriwinkle, 0.25) }),
          stroke: getStroke(getColorWithAlpha(blueMarine, 0.6), 2)
        }),
        getCenteredLabelStyle(getLabel(getFieldValue(feature, Layers.COMPETENCE_CROSS_AREA.zoneFieldKey)))
      ]
    default:
      return () =>
        new Style({
          fill: new Fill({ color: getColorWithAlpha(blueMarine, 0.2) }),
          stroke: getStroke(getColorWithAlpha(blueMarine, 0.6), 2)
        })
  }
}

export const getRegulatoryLayerStyle = (
  feature: FeatureLike,
  isolateLayer?: IsolatedLayerType,
  metadataId?: string | number
) => {
  const layerTitle = getRegulatoryAreaTitle(feature.get('polyName'), feature.get('resume'))
  const colorWithAlpha = getRegulatoryEnvColorWithAlpha(feature.get('id'), layerTitle, feature.get('plan'))

  return getStyle(colorWithAlpha, feature, isolateLayer, metadataId)
}

const getRegulatoryStrokeColor = (plan: string | undefined, isHighlighted: boolean) => {
  switch (plan) {
    case RegulatoryArea.RegulatoryAreaControlPlan.PIRC:
      return isHighlighted ? THEME.color.brightBlue : THEME.color.yaleBlue
    case RegulatoryArea.RegulatoryAreaControlPlan.PSCEM:
      return isHighlighted ? THEME.color.brightGreen : THEME.color.darkPaoloVeroneseGreen
    default:
      return isHighlighted ? THEME.color.brightTurquoise : THEME.color.petrol
  }
}

const getStyle = (
  color: string,
  feature: FeatureLike,
  isolatedLayer: IsolatedLayerType | undefined,
  metadataId: string | number | undefined
) => {
  const metadataIsShowed = feature.get('metadataIsShowed') || feature.get('id') === metadataId
  const isolatedLayerTypeIsRegulatory = isolatedLayer?.type.includes('REGULATORY') ?? false
  const isLayerFilled = isolatedLayer
    ? isolatedLayerTypeIsRegulatory && isolatedLayer?.id === feature.get('id') && isolatedLayer?.isFilled
    : true
  const asMinimap = feature.get('asMinimap')
  const plan = feature.get('plan')

  const strokeColor = asMinimap
    ? getColorWithAlpha(THEME.color.charcoal, 1)
    : getColorWithAlpha(getRegulatoryStrokeColor(plan, metadataIsShowed), 0.7)

  return new Style({
    fill: new Fill({
      color: isLayerFilled ? color : 'transparent'
    }),
    stroke: getStroke(strokeColor, metadataIsShowed || asMinimap ? 3 : 1)
  })
}

export const getRegulatoryEnvColorWithAlpha = (
  type: string | number = '',
  name: string = '',
  plan: string = '',
  isDisabled = false
) => {
  if (isDisabled) {
    return THEME.color.white
  }

  const color = stringToColorInGroup(`${type}`, `${name}`, Layers.REGULATORY_ENV.code, plan)

  return getColorWithAlpha(color, 0.6)
}
