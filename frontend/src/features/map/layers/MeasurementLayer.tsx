import { getFeature } from '@utils/getFeature'
import { getCenter } from 'ol/extent'
import Feature from 'ol/Feature'
import Circle from 'ol/geom/Circle'
import LineString from 'ol/geom/LineString'
import { fromCircle } from 'ol/geom/Polygon'
import Draw from 'ol/interaction/Draw'
import VectorLayer from 'ol/layer/Vector'
import { unByKey } from 'ol/Observable'
import VectorSource from 'ol/source/Vector'
import { getLength } from 'ol/sphere'
import { useCallback, useEffect, useRef } from 'react'

import { measurementStyle, measurementStyleWithCenter } from './styles/measurement.style'
import { Layers } from '../../../domain/entities/layers/constants'
import {
  removeMeasurementDrawed,
  resetMeasurementTypeToAdd,
  setCustomCircleMesurement
} from '../../../domain/shared_slices/Measurement'
import { saveMeasurement } from '../../../domain/use_cases/measurement/saveMeasurement'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { MeasurementOverlay } from '../overlays/MeasurementOverlay'

import type { BaseMapChildrenProps } from '../BaseMap'
import type { Measurement } from '@features/map/layers/measurement'
import type { Coordinate } from 'ol/coordinate'
import type { EventsKey } from 'ol/events'
import type { Geometry } from 'ol/geom'

const DRAW_START_EVENT = 'drawstart'
const DRAW_ABORT_EVENT = 'drawabort'
const DRAW_END_EVENT = 'drawend'

export function MeasurementLayer({ map }: BaseMapChildrenProps) {
  const dispatch = useAppDispatch()

  const distanceUnit = useAppSelector(state => state.map.distanceUnit)

  const { measurementsDrawed, measurementTypeToAdd } = useAppSelector(state => state.measurement)
  const measurementInProgressRef = useRef<Measurement | undefined>(undefined)
  const setMeasurementInProgress = (value: Measurement | undefined) => {
    measurementInProgressRef.current = value
  }
  const currentInteraction = useRef<Draw | undefined>(undefined)
  const vectorSourceRef = useRef<VectorSource<Feature<Geometry>> | undefined>(undefined)
  const GetVectorSource = () => {
    if (vectorSourceRef.current === undefined) {
      vectorSourceRef.current = new VectorSource({ wrapX: false })
    }

    return vectorSourceRef.current
  }

  useEffect(() => {
    if (map) {
      const vectorLayer = new VectorLayer({
        className: Layers.MEASUREMENT.code,
        renderBuffer: 7,
        source: GetVectorSource(),
        style: [measurementStyle(), measurementStyleWithCenter],
        zIndex: Layers.MEASUREMENT.zIndex
      })
      map.getLayers().push(vectorLayer)

      return () => {
        if (map) {
          map.removeLayer(vectorLayer)
        }
      }
    }

    return () => {}
  }, [map])

  useEffect(() => {
    if (map) {
      GetVectorSource().clear(true)
      measurementsDrawed.forEach(measurement => {
        const feature = getFeature(measurement.feature?.geometry)

        if (!feature) {
          return
        }
        GetVectorSource().addFeature(feature)
      })
    }
  }, [measurementsDrawed, map])

  useEffect(() => {
    function addEmptyNextMeasurement() {
      setMeasurementInProgress({
        coordinates: undefined,
        distanceUnit: undefined,
        feature: undefined,
        measurement: undefined
      })
    }

    function startDrawing(event) {
      const firstTooltipCoordinates = event.coordinate

      setMeasurementInProgress({
        center: getCenter(event.feature.getGeometry().getExtent()),
        coordinates: event.feature.getGeometry().getLastCoordinate(),
        distanceUnit,
        measurement: 0
      })

      return event.feature.getGeometry().on('change', changeEvent => {
        function updateMeasurementOnNewPoint(e, tooltipCoordinates: Coordinate) {
          const geom = e.target
          let coordinates = tooltipCoordinates
          if (geom instanceof LineString) {
            coordinates = geom.getLastCoordinate()
            setMeasurementInProgress({
              coordinates,
              distanceUnit,
              measurement: getLength(geom)
            })
          } else if (geom instanceof Circle) {
            const radius = getLength(fromCircle(geom)) / (2 * Math.PI)

            coordinates = geom.getLastCoordinate()

            dispatch(
              setCustomCircleMesurement({
                center: getCenter(geom.getExtent()),
                radius
              })
            )

            setMeasurementInProgress({
              center: getCenter(geom.getExtent()),
              coordinates,
              distanceUnit,
              measurement: radius
            })
          }
        }

        updateMeasurementOnNewPoint(changeEvent, firstTooltipCoordinates)
      })
    }

    function drawNewFeatureOnMap() {
      if (!measurementTypeToAdd) {
        return
      }
      const draw = new Draw({
        source: GetVectorSource(),
        stopClick: true,
        style: [measurementStyle(), measurementStyleWithCenter],
        type: measurementTypeToAdd
      })
      let listener: EventsKey | EventsKey[]

      draw.on(DRAW_START_EVENT, event => {
        listener = startDrawing(event)
      })

      draw.on(DRAW_ABORT_EVENT, () => {
        unByKey(listener)
        dispatch(resetMeasurementTypeToAdd())
        setMeasurementInProgress(undefined)
      })

      draw.on(DRAW_END_EVENT, event => {
        dispatch(saveMeasurement(event.feature, measurementInProgressRef.current?.measurement ?? 0))
        unByKey(listener)
        dispatch(resetMeasurementTypeToAdd())
        setMeasurementInProgress(undefined)
      })
      currentInteraction.current = draw
      map?.addInteraction(currentInteraction.current)
    }

    if (map && measurementTypeToAdd) {
      addEmptyNextMeasurement()
      drawNewFeatureOnMap()
    }

    // we don't want to draw multiple circle if the user changes the distance unit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, map, measurementTypeToAdd])

  useEffect(() => {
    if (!measurementTypeToAdd) {
      setMeasurementInProgress(undefined)

      window.setTimeout(() => {
        if (currentInteraction.current) {
          map?.removeInteraction(currentInteraction.current)
        }
      }, 300)
    }
  }, [map, measurementTypeToAdd])

  const deleteFeature = useCallback(
    featureId => {
      const feature = GetVectorSource().getFeatureById(featureId)
      if (feature) {
        GetVectorSource().removeFeature(feature)
        GetVectorSource().changed()
      }

      dispatch(removeMeasurementDrawed(featureId))
    },
    [dispatch]
  )

  return (
    <>
      {measurementsDrawed.map(measurement => (
        <MeasurementOverlay
          key={measurement.feature?.id}
          coordinates={measurement.coordinates}
          deleteFeature={deleteFeature}
          id={measurement.feature?.id}
          map={map}
          measurement={measurement.measurement}
          type={measurement.feature?.geometry?.type}
        />
      ))}

      <div>
        {measurementInProgressRef.current ? (
          <MeasurementOverlay
            coordinates={measurementInProgressRef.current?.coordinates}
            map={map}
            measurement={measurementInProgressRef.current?.measurement}
            type={measurementTypeToAdd}
          />
        ) : null}
      </div>
    </>
  )
}
