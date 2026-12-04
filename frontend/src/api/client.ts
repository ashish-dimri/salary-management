// The single place that talks HTTP to the Rails API.
export async function apiRequest<T>(path: string): Promise<T> {
  const response = await fetch(new URL(path, window.location.origin))

  return (await response.json()) as T
}
