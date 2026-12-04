// The single place that talks HTTP to the Rails API.

// An error response from the API, keeping the status and parsed body so
// callers can react (e.g. 401 -> sign in, 422 -> show field errors).
export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`API request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type RequestOptions = { method?: string; body?: unknown }

export async function apiRequest<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const response = await fetch(new URL(path, window.location.origin), {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  // 204 No Content (e.g. DELETE) has no body to parse.
  const data: unknown = response.status === 204 ? undefined : await response.json()

  if (!response.ok) throw new ApiError(response.status, data)

  return data as T
}
