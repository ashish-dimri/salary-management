import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/server'
import { apiRequest } from './client'

describe('apiRequest', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: { countries: [] } })))

    await expect(apiRequest('/api/v1/lookups')).resolves.toEqual({ data: { countries: [] } })
  })
})
