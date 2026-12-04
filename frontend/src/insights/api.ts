import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api/client'
import type { EmployeeQuery } from '../employees/api'

export type Overview = {
  headcount: number
  total_payroll_usd: number
  median_salary_usd: number | null
}

export type CountryStats = {
  country_code: string
  country_name: string
  currency_code: string
  headcount: number
  min_salary: number
  max_salary: number
  avg_salary: number
  median_salary: number
  min_salary_usd: number
  max_salary_usd: number
  avg_salary_usd: number
  median_salary_usd: number
}

export type JobTitleStats = {
  job_title: string
  headcount: number
  min_salary: number
  avg_salary: number
  max_salary: number
}

export type CountryJobTitles = {
  country_code: string
  currency_code: string
  job_titles: JobTitleStats[]
}

export type DepartmentStats = {
  department: string
  headcount: number
  payroll_usd: number
  avg_salary_usd: number
}

export type SalaryBand = { min: number; max: number; headcount: number }

export type Distribution = {
  currency_code: string
  bands: SalaryBand[]
}

function useInsight<T>(path: string, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['insights', path],
    queryFn: async () => (await apiRequest<{ data: T }>(`/api/v1/insights/${path}`)).data,
    enabled,
  })
}

export const useOverview = () => useInsight<Overview>('overview')
export const useCountryStats = () => useInsight<CountryStats[]>('countries')
export const useCountryJobTitles = (countryCode: string | null) =>
  useInsight<CountryJobTitles>(`countries/${countryCode}/job_titles`, { enabled: countryCode !== null })
export const useDepartmentStats = () => useInsight<DepartmentStats[]>('departments')
// No country: the whole organisation in USD. A country: its local currency.
export const useDistribution = (countryCode: string | null) =>
  useInsight<Distribution>(countryCode ? `distribution?country=${countryCode}` : 'distribution')

export type PaySummary = {
  currency_code: string
  headcount: number
  avg_salary: number | null
  median_salary: number | null
  min_salary: number | null
  max_salary: number | null
}

// Takes the same filters as the employee list (country, department,
// job_title, q). Keyed under 'employees' so saving an employee refreshes it.
export function usePaySummary(filters: EmployeeQuery) {
  const search = new URLSearchParams(filters).toString()

  return useQuery({
    queryKey: ['employees', 'summary', filters],
    queryFn: async () =>
      (await apiRequest<{ data: PaySummary }>(`/api/v1/insights/summary${search ? `?${search}` : ''}`)).data,
    placeholderData: keepPreviousData,
  })
}
