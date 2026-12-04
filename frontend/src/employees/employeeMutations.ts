import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../api/client'

export type EmployeeInput = {
  full_name: string
  email: string
  job_title: string
  department: string
  country_code: string
  salary: number | ''
  hire_date: string
}

export function useDeleteEmployee(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiRequest(`/api/v1/employees/${id}`, { method: 'DELETE' }),
    // The deleted employee is dropped from the cache rather than refetched:
    // asking for it again could only return 404. Lists are refreshed.
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['employees', id], exact: true })
      return queryClient.invalidateQueries({
        queryKey: ['employees'],
        predicate: (query) => query.queryKey[1] !== id,
      })
    },
  })
}

// Saving changes the list and possibly the job titles and departments in
// use, so both caches are refreshed. The refresh runs in the background:
// the save is done once the API accepts it, so the user isn't kept waiting.
export function useSaveEmployee(id?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (employee: EmployeeInput) =>
      apiRequest(id ? `/api/v1/employees/${id}` : '/api/v1/employees', {
        method: id ? 'PATCH' : 'POST',
        body: { employee },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['employees'] })
      void queryClient.invalidateQueries({ queryKey: ['lookups'] })
    },
  })
}
