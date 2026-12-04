import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/server'
import { ApiError, apiRequest } from './client'

describe('apiRequest', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: { countries: [] } })))

    await expect(apiRequest('/api/v1/lookups')).resolves.toEqual({ data: { countries: [] } })
  })

  it('sends the method and a JSON body', async () => {
    let received: { method: string; contentType: string | null; body: unknown } | undefined
    server.use(
      http.post('*/api/v1/session', async ({ request }) => {
        received = {
          method: request.method,
          contentType: request.headers.get('Content-Type'),
          body: await request.json(),
        }
        return HttpResponse.json({ data: { email_address: 'hr@acme.test' } })
      }),
    )

    await apiRequest('/api/v1/session', { method: 'POST', body: { email_address: 'hr@acme.test' } })

    expect(received).toEqual({
      method: 'POST',
      contentType: 'application/json',
      body: { email_address: 'hr@acme.test' },
    })
  })

  it('resolves to undefined for 204 No Content', async () => {
    server.use(http.delete('*/api/v1/session', () => new HttpResponse(null, { status: 204 })))

    await expect(apiRequest('/api/v1/session', { method: 'DELETE' })).resolves.toBeUndefined()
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
