import { useGetControlUnitsQuery } from '@api/controlUnitsAPI'
import { useGetRegulatoryAreasQuery } from '@api/regulatoryAreasAPI'
import { NoResult } from '@components/Table/NoResult/NoResult'
import { SelectableRowsTable } from '@components/Table/TableWithSelectableRows'
import { StyledSkeletonRow } from '@features/commonComponents/Skeleton'
import { dashboardFiltersActions } from '@features/Dashboard/components/DashboardForm/slice'
import { useAppDispatch } from '@hooks/useAppDispatch'
import { useTable } from '@hooks/useTable'
import { useTableVirtualizer } from '@hooks/useTableVirtualizer'
import { Icon } from '@mtes-mct/monitor-ui'
import { type SortingState } from '@tanstack/react-table'
import { isLegacyFirefox } from '@utils/isLegacyFirefox'
import { paths } from 'paths'
import { useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'

import { Columns } from './Columns'
import { Row } from './Row'

import type { Dashboard } from '@features/Dashboard/types'
import type { Row as RowType } from '@tanstack/table-core/build/lib/types'

interface DashboardsTableProps {
  dashboards: Dashboard.Dashboard[]
  isFetching: boolean
  isLoading: boolean
}

export function DashboardsTable({ dashboards, isFetching, isLoading }: DashboardsTableProps) {
  const dispatch = useAppDispatch()
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const { pathname } = useLocation()
  const legacyFirefoxOffset = pathname !== paths.sidewindow && isLegacyFirefox() ? -25 : 0

  const { data: regulatoryAreas } = useGetRegulatoryAreasQuery()
  const { data: controlUnits } = useGetControlUnitsQuery()

  const flattenRegulatoryAreas = useMemo(
    () => regulatoryAreas?.regulatoryAreasByLayer.flatMap(group => group.regulatoryAreas) ?? [],
    [regulatoryAreas]
  )

  const hasNoResult = useMemo(
    () => !isFetching && !isLoading && dashboards.length === 0,
    [dashboards.length, isFetching, isLoading]
  )

  const columns = useMemo(
    () =>
      isLoading
        ? Columns(flattenRegulatoryAreas, controlUnits, legacyFirefoxOffset, false).map(column => ({
            ...column,
            cell: StyledSkeletonRow
          }))
        : Columns(flattenRegulatoryAreas, controlUnits, legacyFirefoxOffset, isFetching),
    [isFetching, isLoading, controlUnits, flattenRegulatoryAreas, legacyFirefoxOffset]
  )

  const [sorting, setSorting] = useState<SortingState>([{ desc: true, id: 'updatedAt' }])
  const tableData = useMemo(() => (isLoading ? Array(5).fill({}) : dashboards), [isLoading, dashboards])

  const table = useTable({
    columnPinning: {
      left: ['name'],
      right: ['actions']
    },
    columns,
    data: tableData,
    setSorting,
    sorting,
    withRowSelection: false
  })

  const { rows } = table.getRowModel()

  const rowVirtualizer = useTableVirtualizer({
    estimateSize: 45,
    ref: tableContainerRef,
    rows
  })

  const virtualRows = rowVirtualizer.getVirtualItems()

  const resetFilters = () => {
    dispatch(dashboardFiltersActions.resetListFilters())
  }

  return (
    <SelectableRowsTable
      ref={tableContainerRef}
      className="dashboard-table"
      columnsLength={columns.length}
      rows={
        <>
          {hasNoResult ? (
            <NoResult
              columnsLength={columns.length}
              Icon={Icon.Bullseye}
              onReset={resetFilters}
              title="Aucun tableau de bord"
            />
          ) : (
            <>
              {virtualRows?.map(virtualRow => {
                const row = rows[virtualRow.index] as RowType<Dashboard.Dashboard>

                return <Row key={virtualRow.key} row={row} rowVirtualizer={rowVirtualizer} virtualRow={virtualRow} />
              })}
            </>
          )}
        </>
      }
      rowVirtualizer={rowVirtualizer}
      stickyLeftBorderIndex={3}
      table={table}
      virtualRows={virtualRows}
    />
  )
}
