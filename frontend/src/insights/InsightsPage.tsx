import { SimpleGrid, Stack, Title } from '@mantine/core'
import { formatMoney } from '../lib/format'
import { useOverview } from './api'
import { StatCard } from './StatCard'

export function InsightsPage() {
  const { data: overview } = useOverview()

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
    </Stack>
  )
}
