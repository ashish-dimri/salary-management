import { Drawer, Group, Select, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useLookups } from '../api/lookups'
import { formatDate, formatMoney } from '../lib/format'
import { useCountryJobTitles, useCountryStats, useDepartmentStats, useDistribution, useOverview } from './api'
import { CountryTable } from './CountryTable'
import { DepartmentTable } from './DepartmentTable'
import { DistributionChart } from './DistributionChart'
import { GroupPay } from './GroupPay'
import { JobTitleTable } from './JobTitleTable'
import { StatCard } from './StatCard'

export function InsightsPage() {
  const { data: overview } = useOverview()
  const { data: lookups } = useLookups()
  const ratesAsOf = lookups?.countries.map((country) => country.rate_as_of).sort().at(-1)
  const { data: countries } = useCountryStats()
  const { data: departments } = useDepartmentStats()
  const [distributionCountry, setDistributionCountry] = useState<string | null>(null)
  const { data: distribution } = useDistribution(distributionCountry)

  // The selected country is kept in the URL so a drill-down can be shared.
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCode = searchParams.get('country')
  const selectedCountry = countries?.find((country) => country.country_code === selectedCode)
  const { data: jobTitles } = useCountryJobTitles(selectedCode)

  return (
    <Stack>
      <div>
        <Title order={2}>Insights</Title>
        {ratesAsOf && (
          <Text size="sm" c="dimmed">
            USD figures use fixed exchange rates as of {formatDate(ratesAsOf)}.
          </Text>
        )}
      </div>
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
      <GroupPay />
      <Group justify="space-between" align="end">
        <Title order={3}>Salary distribution</Title>
        <Select
          label="Distribution for"
          placeholder="Whole organisation (USD)"
          data={countries?.map((country) => ({ value: country.country_code, label: country.country_name })) ?? []}
          value={distributionCountry}
          onChange={setDistributionCountry}
          clearable
          w={240}
        />
      </Group>
      {distribution && <DistributionChart distribution={distribution} />}
      <Title order={3}>By country</Title>
      {countries && (
        <CountryTable countries={countries} onSelect={(code) => setSearchParams({ country: code })} />
      )}
      {/* A drawer rather than a section below the table, so the breakdown
          appears where the HR Manager is looking when they click a country. */}
      <Drawer
        opened={selectedCode !== null}
        onClose={() => setSearchParams({})}
        position="right"
        size="xl"
        title={selectedCountry && `Job titles in ${selectedCountry.country_name}`}
        closeButtonProps={{ 'aria-label': 'Close' }}
      >
        {jobTitles && <JobTitleTable breakdown={jobTitles} />}
      </Drawer>
      <Title order={3}>By department</Title>
      {departments && <DepartmentTable departments={departments} />}
    </Stack>
  )
}
