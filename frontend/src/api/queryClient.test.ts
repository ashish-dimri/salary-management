import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { createQueryClient } from './queryClient'

type Retry = (failureCount: number, error: Error) => boolean

const retry = () => createQueryClient().getDefaultOptions().queries?.retry as Retry

describe('createQueryClient', () => {
  it('does not retry a request the API rejected, such as 404 Not Found', () => {
    expect(retry()(0, new ApiError(404, { error: 'Not found' }))).toBe(false)
    expect(retry()(0, new ApiError(422, { errors: {} }))).toBe(false)
  })

  it('retries server and network errors up to three times', () => {
    expect(retry()(0, new ApiError(503, null))).toBe(true)
    expect(retry()(2, new TypeError('Failed to fetch'))).toBe(true)
    expect(retry()(3, new ApiError(503, null))).toBe(false)
  })
})
