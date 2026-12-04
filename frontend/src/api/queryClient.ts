import { QueryClient } from '@tanstack/react-query'

// The query client the app runs with. Tests build their own, with retries
// off, so failures show up immediately.
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount) => failureCount < 3,
      },
    },
  })
}
