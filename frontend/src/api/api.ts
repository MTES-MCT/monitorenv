import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { normalizeRtkBaseQuery } from '@utils/normalizeRtkBaseQuery'
import { withNetworkRetry } from '@utils/withNetworkRetry'

import type { BackendApiErrorResponse } from './types'

// =============================================================================
// Monitorenv Private API

const monitorenvPrivateApiQuery = withNetworkRetry(
  fetchBaseQuery({
    baseUrl: '/bff',
    credentials: 'include'
  })
)
export const monitorenvPrivateApi = createApi({
  baseQuery: async (args, api, extraOptions) => {
    const result = await normalizeRtkBaseQuery(monitorenvPrivateApiQuery)(args, api, extraOptions)
    if (result.error) {
      return {
        error: {
          data: result.error.data as BackendApiErrorResponse,
          status: result.error.status
        }
      }
    }

    return result
  },
  endpoints: () => ({}),
  reducerPath: 'monitorenvPrivateApi',
  refetchOnReconnect: true,
  tagTypes: [
    'Dashboards',
    'ExtractArea',
    'Infractions',
    'InfractionsSuspicions',
    'Missions',
    'NearbyUnits',
    'RegulatoryAreas',
    'Reportings',
    'Tags',
    'VigilanceAreas',
    'Vessels'
  ]
})

// =============================================================================
// Monitorenv Public API

const monitorenvPublicApiQuery = withNetworkRetry(
  fetchBaseQuery({
    baseUrl: '/api'
  })
)
export const monitorenvPublicApi = createApi({
  baseQuery: async (args, api, extraOptions) => {
    const result = await normalizeRtkBaseQuery(monitorenvPublicApiQuery)(args, api, extraOptions)
    if (result.error) {
      return {
        error: {
          data: result.error.data as BackendApiErrorResponse,
          status: result.error.status
        }
      }
    }

    return result
  },
  endpoints: () => ({}),
  reducerPath: 'monitorenvPublicApi',
  refetchOnReconnect: true,
  tagTypes: ['Administrations', 'ControlUnits', 'Stations', 'Themes']
})
