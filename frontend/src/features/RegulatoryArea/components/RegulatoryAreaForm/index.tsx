import {
  useGetLayerNamesQuery,
  useGetRegulatoryAreaByIdQuery,
  useGetRegulatoryAreaGroupByIdQuery
} from '@api/regulatoryAreasAPI'
import { CancelEditDialog } from '@components/Dialog/CancelEditDialog'
import { Bold } from '@components/style'
import { BACK_OFFICE_MENU_PATH, BackOfficeMenuKey } from '@features/BackOffice/components/BackofficeMenu/constants'
import { Title } from '@features/BackOffice/components/style'
import { MapAttributionsBox } from '@features/map/controls/MapAttributionsBox'
import { MapCoordinatesBox } from '@features/map/controls/MapCoordinatesBox'
import { MapLayer } from '@features/map/layers/MapLayer'
import { MapExtentController } from '@features/map/MapExtentController'
import { ZoomListener } from '@features/map/ZoomListener'
import { toPropagatedValues, toRegulatoryAreaToSave } from '@features/RegulatoryArea/propagatedValues'
import { regulatoryAreaBoActions } from '@features/RegulatoryArea/slice'
import { MapContainer, RegulatoryWrapper, StyledBackofficeWrapper } from '@features/RegulatoryArea/style'
import { createOrUpdateRegulatoryArea } from '@features/RegulatoryArea/useCases/createOrUpdateRegulatoryArea'
import { useAppDispatch } from '@hooks/useAppDispatch'
import { useAppSelector } from '@hooks/useAppSelector'
import { Accent, Button, customDayjs, Icon, LinkButton } from '@mtes-mct/monitor-ui'
import { skipToken } from '@reduxjs/toolkit/query'
import { Formik } from 'formik'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import styled from 'styled-components'

import { BaseLayerSelector } from '../BaseLayerSelector'
import { FormContent } from './FormContent'
import { RegulatoryAreaFormSchema } from './Schema'
import { BackofficeRegulatoryAreaLayer } from '../Layers/BackofficeRegulatoryAreaLayer'

import type { RegulatoryArea } from '@features/RegulatoryArea/types'

const mapChildrensComponents = [
  // @ts-ignore
  <ZoomListener key="ZoomListener" />,
  <MapAttributionsBox key="MapAttributionsBox" />,
  // @ts-ignore
  <MapCoordinatesBox key="MapCoordinatesBox" />,
  // @ts-ignore
  <BackofficeRegulatoryAreaLayer key="BackofficeRegulatoryAreaLayer" />,
  // @ts-ignore
  <MapExtentController key="MapExtentController" />
]

export function RegulatoryAreaForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { regulatoryAreaId } = useParams()
  const [searchParams] = useSearchParams()
  const groupId = searchParams.get('groupId')

  const selectedBaseLayer = useAppSelector(state => state.regulatoryAreaBo.selectedBaseLayer)

  const [isCancelEditDialogOpen, setIsCancelEditDialogOpen] = useState(false)

  const isEditing = !!regulatoryAreaId && regulatoryAreaId !== 'new'
  const { currentData: regulatoryArea } = useGetRegulatoryAreaByIdQuery(
    isEditing ? Number(regulatoryAreaId) : skipToken
  )

  const { data: regulatoryAreaGroup } = useGetRegulatoryAreaGroupByIdQuery(
    groupId && !Number.isNaN(+groupId) ? +groupId : skipToken
  )

  const { data: layerNames } = useGetLayerNamesQuery()

  const initialValues = useMemo(() => {
    const group = isEditing
      ? layerNames?.find(
          ({ group: { layerName, location: groupLocation } }) =>
            layerName === regulatoryArea?.layerName && groupLocation === regulatoryArea?.location
        )?.group
      : regulatoryAreaGroup?.group

    // The form edits the own values of the regulatory area: the group values are displayed next to them
    const ownValues = toPropagatedValues(regulatoryArea?.ownValues ?? regulatoryArea)
    const propagatedFieldsFromGroup: Pick<
      RegulatoryArea.RegulatoryAreaFormValues,
      keyof RegulatoryArea.PropagatedValues | 'detachedFields' | 'groupValues' | 'inheritedFields'
    > = {
      ...ownValues,
      detachedFields: [],
      groupValues: toPropagatedValues(group),
      inheritedFields: isEditing ? regulatoryArea?.inheritedFields : group?.propagatedFields
    }

    return {
      additionalRefReg: regulatoryArea?.additionalRefReg ?? [],
      creation: regulatoryArea?.creation,
      date: regulatoryArea?.date ?? customDayjs().toISOString(),
      dateFin: regulatoryArea?.dateFin,
      editeur: regulatoryArea?.editeur,
      editionBo: regulatoryArea?.editionBo,
      editionCacem: regulatoryArea?.editionCacem,
      facade: regulatoryArea?.facade,
      geom: regulatoryArea?.geom,
      id: regulatoryArea?.id,
      layerName: regulatoryArea?.layerName ?? regulatoryAreaGroup?.group.layerName,
      location: regulatoryArea?.location ?? regulatoryAreaGroup?.group.location,
      observations: regulatoryArea?.observations,
      plan: regulatoryArea?.plan ?? [],
      polyName: regulatoryArea?.polyName,
      refReg: regulatoryArea?.refReg,
      source: regulatoryArea?.source,
      type: regulatoryArea?.type,
      url: regulatoryArea?.url,
      ...propagatedFieldsFromGroup
    } as RegulatoryArea.RegulatoryAreaFormValues
  }, [regulatoryArea, regulatoryAreaGroup, isEditing, layerNames])

  const backToList = () => {
    dispatch(regulatoryAreaBoActions.setNewRegulatoryAreaId(undefined))
    if (location.state?.from) {
      navigate(location.state?.from)
    } else {
      navigate(`/backoffice${BACK_OFFICE_MENU_PATH[BackOfficeMenuKey.REGULATORY_AREA_LIST]}`)
    }
  }

  const saveRegulatoryArea = async (values: RegulatoryArea.RegulatoryAreaFormValues) => {
    const savedRegulatoryArea = await dispatch(createOrUpdateRegulatoryArea(toRegulatoryAreaToSave(values)))
    if (savedRegulatoryArea?.id && !location.pathname.includes(`${savedRegulatoryArea.id}`)) {
      navigate(
        `/backoffice${BACK_OFFICE_MENU_PATH[BackOfficeMenuKey.REGULATORY_AREA_LIST]}/${savedRegulatoryArea.id}`,
        { state: { from: location.state?.from } }
      )
    }
  }

  const cancelEdition = (isDirty: boolean) => {
    if (isDirty) {
      setIsCancelEditDialogOpen(true)
    } else {
      backToList()
    }
  }

  return (
    <StyledBackofficeWrapper>
      <RegulatoryWrapper>
        <Formik
          key={regulatoryAreaId}
          enableReinitialize
          initialValues={initialValues}
          onSubmit={saveRegulatoryArea}
          validateOnChange={false}
          validationSchema={RegulatoryAreaFormSchema}
        >
          {({ dirty, handleSubmit, values }) => (
            <>
              <StyledLinkButton Icon={Icon.Chevron} onClick={() => cancelEdition(dirty)}>
                {location.state?.from &&
                (location.state.from as string).includes(BACK_OFFICE_MENU_PATH[BackOfficeMenuKey.REGULATORY_AREA_GROUP])
                  ? 'Revenir au groupe de réglementations'
                  : 'Revenir à la liste des zones réglementaires'}
              </StyledLinkButton>

              <Title>{regulatoryAreaId ? 'Modifier une réglementation' : 'Saisir une nouvelle réglementation'}</Title>
              {isCancelEditDialogOpen && (
                <CancelEditDialog
                  onCancel={() => setIsCancelEditDialogOpen(false)}
                  onConfirm={backToList}
                  text={
                    <>
                      <p>Vous êtes en train d&apos;abandonner</p>
                      <Bold>{`${isEditing ? "l'édition" : 'la création'} de la zone réglementaire.`}</Bold>
                    </>
                  }
                />
              )}
              <StyledForm onSubmit={handleSubmit}>
                <FormContent isEditing={isEditing} />

                <Footer>
                  <Button accent={Accent.SECONDARY} onClick={() => cancelEdition(dirty)}>
                    Fermer
                  </Button>
                  <Button disabled={!dirty || !values?.geom} type="submit">
                    {isEditing ? 'Enregistrer les modifications' : 'Créer la réglementation'}
                  </Button>
                </Footer>
              </StyledForm>
            </>
          )}
        </Formik>
      </RegulatoryWrapper>

      <>
        <BaseLayerSelector />
        <MapContainer>
          {[...mapChildrensComponents, <MapLayer key="MapLayer" selectedBaseLayer={selectedBaseLayer} />]}
        </MapContainer>
      </>
    </StyledBackofficeWrapper>
  )
}

const StyledLinkButton = styled(LinkButton)`
  margin-bottom: 24px;

  > span {
    svg {
      transform: rotate(90deg);
    }
  }
`

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 24px;
  min-height: 0;
`

const Footer = styled.footer`
  background-color: ${p => p.theme.color.white};
  border-top: 1px solid ${p => p.theme.color.lightGray};
  bottom: 0;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 0;
  position: sticky;
  width: 100%;
  z-index: 6;
`
