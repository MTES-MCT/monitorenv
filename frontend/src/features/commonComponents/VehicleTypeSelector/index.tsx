/* eslint-disable react/jsx-props-no-spreading */
import { Select } from '@mtes-mct/monitor-ui'
import styled from 'styled-components'

import { vehicleTypeLabels } from '../../../domain/entities/vehicleType'

import type { Promisable } from 'type-fest'

type VehicleTypeSelectorProps = {
  dataCy?: string
  disabled: boolean
  error?: string
  isLight?: boolean
  isRequired?: boolean
  name: string
  onChange: (nextValue: string | undefined) => Promisable<void>
  value?: string
}
export function VehicleTypeSelector({
  dataCy,
  disabled,
  error,
  isLight = true,
  isRequired = false,
  name,
  onChange,
  value
}: VehicleTypeSelectorProps) {
  const vehicleTypeFieldList = Object.values(vehicleTypeLabels)

  return (
    <SelectorWrapper>
      <Select
        data-cy={dataCy}
        disabled={disabled}
        error={error}
        isErrorMessageHidden
        isLight={isLight}
        isRequired={isRequired}
        label="Type de véhicule"
        name={name}
        onChange={onChange}
        options={vehicleTypeFieldList}
        searchable={false}
        value={value}
      />
    </SelectorWrapper>
  )
}

const SelectorWrapper = styled.div`
  flex: 1;
`
