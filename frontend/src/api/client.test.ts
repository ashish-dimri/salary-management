import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/server'
import { ApiError, apiRequest } from './client'

describe('apiRequest', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: { countries: [] } })))

    await expect(apiRequest('/api/v1/lookups')).resolves.toEqual({ data: { countries: [] } })
  })

  it('throws an ApiError carrying the status and body for error responses', async () => {
    server.use(
      http.get('*/api/v1/employees/1', () => HttpResponse.json({ error: 'Not found' }, { status: 404 })),
    )

    const error = await apiRequest('/api/v1/employees/1').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, body: { error: 'Not found' } })
  })
})
