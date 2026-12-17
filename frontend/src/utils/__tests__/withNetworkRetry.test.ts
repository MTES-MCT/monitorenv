import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals'

import { withNetworkRetry } from '../withNetworkRetry'

import type { BaseQueryApi } from '@reduxjs/toolkit/query'

const FETCH_ERROR = { error: { error: 'TypeError: Failed to fetch', status: 'FETCH_ERROR' as const } }
const SERVER_ERROR = { error: { data: {}, status: 500 } }
const SUCCESS = { data: [] }

const api = { signal: new AbortController().signal } as BaseQueryApi

describe('utils/withNetworkRetry()', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('should retry a GET request failing with a network error until it succeeds', async () => {
    const baseQuery = jest.fn<() => Promise<any>>().mockResolvedValueOnce(FETCH_ERROR).mockResolvedValueOnce(SUCCESS)

    const promise = withNetworkRetry(baseQuery)('/v1/stations', api, {})
    await jest.advanceTimersByTimeAsync(2000)

    await expect(promise).resolves.toEqual(SUCCESS)
    expect(baseQuery).toHaveBeenCalledTimes(2)
  })

  it('should stop retrying after 3 retries', async () => {
    const baseQuery = jest.fn<() => Promise<any>>().mockResolvedValue(FETCH_ERROR)

    const promise = withNetworkRetry(baseQuery)('/v1/stations', api, {})
    await jest.advanceTimersByTimeAsync(2000 + 4000 + 6000)

    await expect(promise).resolves.toEqual(FETCH_ERROR)
    expect(baseQuery).toHaveBeenCalledTimes(4)
  })

  it('should not retry a server error', async () => {
    const baseQuery = jest.fn<() => Promise<any>>().mockResolvedValue(SERVER_ERROR)

    await expect(withNetworkRetry(baseQuery)('/v1/stations', api, {})).resolves.toEqual(SERVER_ERROR)
    expect(baseQuery).toHaveBeenCalledTimes(1)
  })

  it('should not retry a non-GET request', async () => {
    const baseQuery = jest.fn<() => Promise<any>>().mockResolvedValue(FETCH_ERROR)

    await expect(withNetworkRetry(baseQuery)({ method: 'PUT', url: '/v1/missions/1' }, api, {})).resolves.toEqual(
      FETCH_ERROR
    )
    expect(baseQuery).toHaveBeenCalledTimes(1)
  })
})
