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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employees'] }),
  })
}

// Saving changes the list and possibly the job titles and departments in
// use, so both caches are refreshed.
export function useSaveEmployee(id?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (employee: EmployeeInput) =>
      apiRequest(id ? `/api/v1/employees/${id}` : '/api/v1/employees', {
        method: id ? 'PATCH' : 'POST',
        body: { employee },
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['employees'] }),
        queryClient.invalidateQueries({ queryKey: ['lookups'] }),
      ]),
  })
}
