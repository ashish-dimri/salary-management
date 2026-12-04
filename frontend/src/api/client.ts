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

export async function apiRequest<T>(path: string): Promise<T> {
  const response = await fetch(new URL(path, window.location.origin))
  const body: unknown = await response.json()

  if (!response.ok) throw new ApiError(response.status, body)

  return body as T
}
