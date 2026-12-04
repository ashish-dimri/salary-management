import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

// The query client the app runs with. Tests build their own, with retries
// off, so failures show up immediately.
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // A 4xx (not found, not signed in, invalid) gives the same answer
        // however often it is asked, so only server and network errors are
        // retried.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status < 500) return false
          return failureCount < 3
        },
      },
    },
  })
}
