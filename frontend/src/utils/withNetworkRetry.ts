import { retry } from '@reduxjs/toolkit/query/react'

import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'

const MAX_NETWORK_RETRIES = 3

const isGetRequest = (args: string | FetchArgs) =>
  typeof args === 'string' || !args.method || args.method.toUpperCase() === 'GET'

/**
 * Retry GET requests failing because of a network error (`FETCH_ERROR`).
 *
 * This typically happens when the computer wakes up from sleep or is unlocked:
 * paused polling timers fire immediately, before the network (Wi-Fi, VPN) is back.
 * Non-GET requests are never retried, to avoid duplicating writes.
 */
export const withNetworkRetry = (baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>) =>
  retry(baseQuery, {
    // 2s, 4s, 6s
    backoff: async (attempt: number) => {
      await new Promise(resolve => {
        setTimeout(resolve, 2000 * attempt)
      })
    },
    retryCondition: (error, args, { attempt }) =>
      attempt <= MAX_NETWORK_RETRIES &&
      (error as FetchBaseQueryError).status === 'FETCH_ERROR' &&
      isGetRequest(args as string | FetchArgs)
  })
