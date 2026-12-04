import { useQuery } from '@tanstack/react-query'
import { ApiError, apiRequest } from '../api/client'

export type CurrentUser = { email_address: string }

export const sessionQueryKey = ['session'] as const

// The signed-in HR user, or null when signed out (the API answers 401).
export function useCurrentUser() {
  return useQuery({
    queryKey: sessionQueryKey,
    queryFn: async () => {
      try {
        return (await apiRequest<{ data: CurrentUser }>('/api/v1/session')).data
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
  })
}
