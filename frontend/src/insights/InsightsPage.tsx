import { SimpleGrid, Stack, Title } from '@mantine/core'
import { formatMoney } from '../lib/format'
import { useCountryStats, useOverview } from './api'
import { CountryTable } from './CountryTable'
import { StatCard } from './StatCard'

export function InsightsPage() {
  const { data: overview } = useOverview()
  const { data: countries } = useCountryStats()

  return (
    <Stack>
      <Title order={2}>Insights</Title>
      {overview && (
        <SimpleGrid cols={{ base: 1, sm: 3 }}>
          <StatCard label="Headcount" value={overview.headcount.toLocaleString('en-US')} />
          <StatCard label="Annual payroll (USD)" value={formatMoney(overview.total_payroll_usd, 'USD')} />
          <StatCard
            label="Median salary (USD)"
            value={overview.median_salary_usd === null ? '–' : formatMoney(overview.median_salary_usd, 'USD')}
          />
        </SimpleGrid>
      )}
      <Title order={3}>By country</Title>
      {countries && <CountryTable countries={countries} />}
    </Stack>
  )
}
