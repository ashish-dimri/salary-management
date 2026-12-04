import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../api/client'

export type Overview = {
  headcount: number
  total_payroll_usd: number
  median_salary_usd: number | null
}

function useInsight<T>(path: string) {
  return useQuery({
    queryKey: ['insights', path],
    queryFn: async () => (await apiRequest<{ data: T }>(`/api/v1/insights/${path}`)).data,
  })
}

export const useOverview = () => useInsight<Overview>('overview')
