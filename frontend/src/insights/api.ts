import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api/client'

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

function useInsight<T>(path: string) {
  return useQuery({
    queryKey: ['insights', path],
    queryFn: async () => (await apiRequest<{ data: T }>(`/api/v1/insights/${path}`)).data,
  })
}

export const useOverview = () => useInsight<Overview>('overview')
export const useCountryStats = () => useInsight<CountryStats[]>('countries')
