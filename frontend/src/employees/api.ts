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

export type PaySummary = {
  currency_code: string
  headcount: number
  avg_salary: number | null
  median_salary: number | null
  min_salary: number | null
  max_salary: number | null
}

// Only the parameters that choose employees; sorting and paging don't
// change the summary, so they don't trigger a new request.
const SUMMARY_FILTERS = ['q', 'country', 'department', 'job_title']

export function usePaySummary(query: EmployeeQuery) {
  const filters = Object.fromEntries(Object.entries(query).filter(([key]) => SUMMARY_FILTERS.includes(key)))
  const search = new URLSearchParams(filters).toString()

  return useQuery({
    queryKey: ['employees', 'summary', filters],
    queryFn: async () =>
      (await apiRequest<{ data: PaySummary }>(`/api/v1/insights/summary${search ? `?${search}` : ''}`)).data,
    placeholderData: keepPreviousData,
  })
}
