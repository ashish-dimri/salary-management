import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api/client'
import type { Employee, Page } from '../api/types'

export type EmployeeQuery = Record<string, string>

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ['employees', id],
    queryFn: async () => (await apiRequest<{ data: Employee }>(`/api/v1/employees/${id}`)).data,
    enabled: id !== undefined,
  })
}

export function useEmployees(query: EmployeeQuery) {
  const search = new URLSearchParams(query).toString()

  return useQuery({
    queryKey: ['employees', query],
    queryFn: () => apiRequest<Page<Employee>>(`/api/v1/employees${search ? `?${search}` : ''}`),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  })
}
