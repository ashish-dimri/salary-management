import { Anchor, Group, Select, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { Link } from 'react-router'
import { useLookups } from '../api/lookups'
import { usePaySummary } from './api'
import type { EmployeeQuery } from '../employees/api'
import { PaySummaryBar } from './PaySummaryBar'

// Ad-hoc questions the fixed breakdowns can't answer, such as "average
// Engineering salary in the US": pick any combination of filters.
export function GroupPay() {
  const { data: lookups } = useLookups()
  const [filters, setFilters] = useState<EmployeeQuery>({})
  const choose = (key: string) => (value: string | null) => {
    const next = { ...filters }
    if (value) next[key] = value
    else delete next[key]
    setFilters(next)
  }

  return (
    <Stack component="section" aria-labelledby="group-pay-title">
      <Title order={3} id="group-pay-title">
        Pay for a group
      </Title>
      <Group align="end">
        <Select
          label="Country"
          placeholder="All countries"
          data={lookups?.countries.map((country) => ({ value: country.code, label: country.name })) ?? []}
          value={filters.country ?? null}
          onChange={choose('country')}
          clearable
          searchable
        />
        <Select
          label="Department"
          placeholder="All departments"
          data={lookups?.departments ?? []}
          value={filters.department ?? null}
          onChange={choose('department')}
          clearable
          searchable
        />
        <Select
          label="Job title"
          placeholder="All job titles"
          data={lookups?.job_titles ?? []}
          value={filters.job_title ?? null}
          onChange={choose('job_title')}
          clearable
          searchable
        />
      </Group>
      {Object.keys(filters).length > 0 ? (
        <GroupSummary filters={filters} />
      ) : (
        <Text size="sm" c="dimmed">
          Choose a country, department or job title to see its pay.
        </Text>
      )}
    </Stack>
  )
}

function GroupSummary({ filters }: { filters: EmployeeQuery }) {
  const { data: summary } = usePaySummary(filters)
  if (!summary) return null
  if (summary.headcount === 0) return <Text c="dimmed">No employees in this group.</Text>

  // The people behind the numbers, so an odd figure can be checked.
  return (
    <Stack gap="xs">
      <PaySummaryBar summary={summary} />
      <Anchor component={Link} to={`/employees?${new URLSearchParams(filters)}`} size="sm">
        View these {summary.headcount.toLocaleString('en-US')} employees
      </Anchor>
    </Stack>
  )
}
