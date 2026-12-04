import { useQuery } from '@tanstack/react-query'
import { apiRequest } from './client'

export type Country = {
  code: string
  name: string
  currency_code: string
  usd_rate: number
  rate_as_of: string
}

export type Lookups = {
  countries: Country[]
  departments: string[]
  job_titles: string[]
}

// Reference data changes rarely, so it is cached for the session.
export function useLookups() {
  return useQuery({
    queryKey: ['lookups'],
    queryFn: async () => (await apiRequest<{ data: Lookups }>('/api/v1/lookups')).data,
    staleTime: Infinity,
  })
}
