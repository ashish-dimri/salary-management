import { SimpleGrid } from '@mantine/core'
import { StatCard } from '../insights/StatCard'
import { formatMoney } from '../lib/format'
import type { PaySummary } from './api'

// The numbers an HR Manager used to read at the bottom of a filtered
// spreadsheet: shown for whatever the list is currently filtered to.
export function PaySummaryBar({ summary }: { summary: PaySummary }) {
  const { currency_code: currency, avg_salary, median_salary, min_salary, max_salary } = summary
  if (avg_salary === null || median_salary === null || min_salary === null || max_salary === null) return null

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      <StatCard label="Average salary" value={formatMoney(avg_salary, currency)} />
      <StatCard label="Median salary" value={formatMoney(median_salary, currency)} />
      <StatCard
        label="Salary range"
        value={`${formatMoney(min_salary, currency)} – ${formatMoney(max_salary, currency)}`}
      />
    </SimpleGrid>
  )
}
