import { Anchor, Button, Group, Pagination, Select, Stack, Table, Text, TextInput, Title } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useLookups } from '../api/lookups'
import { formatMoney } from '../lib/format'
import { useEmployees, usePaySummary } from './api'
import { PaySummaryBar } from './PaySummaryBar'
import { SortableHeader } from './SortableHeader'

export function EmployeesPage() {
  // List state lives in the URL, so a filtered view can be bookmarked,
  // shared, and survives a refresh or the back button.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = Object.fromEntries(searchParams)
  const { data } = useEmployees(query)
  const { data: summary } = usePaySummary(query)
  const { data: lookups } = useLookups()

  const total = data?.meta.total ?? 0
  const pageCount = data ? Math.ceil(total / data.meta.per_page) : 0
  const goToPage = (page: number) => setSearchParams({ ...query, page: String(page) })

  // Changing what is shown starts again from page 1; empty values are dropped.
  const updateQuery = (changes: Record<string, string | null>) => {
    const next: Record<string, string> = { ...query, ...changes } as Record<string, string>
    delete next.page
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)))
  }

  const sortProps = {
    sort: query.sort,
    direction: query.direction,
    onSort: (column: string, direction: 'asc' | 'desc') => updateQuery({ sort: column, direction }),
  }

  // Debounced so typing a name sends one request, not one per keystroke.
  const [search, setSearch] = useState(query.q ?? '')
  const [debouncedSearch] = useDebouncedValue(search, 300)
  useEffect(() => {
    if (debouncedSearch !== (searchParams.get('q') ?? '')) updateQuery({ q: debouncedSearch })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the typed value
  }, [debouncedSearch])

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={2}>Employees</Title>
        <Group>
          <Text c="dimmed">{total.toLocaleString('en-US')} employees</Text>
          <Button component={Link} to="/employees/new">
            Add employee
          </Button>
        </Group>
      </Group>
      <Group align="end">
        <TextInput
          label="Search"
          placeholder="Name or email"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          w={260}
        />
        <Select
          label="Country"
          placeholder="All countries"
          data={lookups?.countries.map((country) => ({ value: country.code, label: country.name })) ?? []}
          value={query.country ?? null}
          onChange={(value) => updateQuery({ country: value })}
          clearable
          searchable
        />
        <Select
          label="Department"
          placeholder="All departments"
          data={lookups?.departments ?? []}
          value={query.department ?? null}
          onChange={(value) => updateQuery({ department: value })}
          clearable
          searchable
        />
        <Select
          label="Job title"
          placeholder="All job titles"
          data={lookups?.job_titles ?? []}
          value={query.job_title ?? null}
          onChange={(value) => updateQuery({ job_title: value })}
          clearable
          searchable
        />
      </Group>
      {summary && <PaySummaryBar summary={summary} />}
      <Table.ScrollContainer minWidth={900}>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <SortableHeader column="full_name" {...sortProps}>
                Name
              </SortableHeader>
              <SortableHeader column="job_title" {...sortProps}>
                Job title
              </SortableHeader>
              <SortableHeader column="department" {...sortProps}>
                Department
              </SortableHeader>
              <SortableHeader column="country" {...sortProps}>
                Country
              </SortableHeader>
              <Table.Th ta="right">Salary</Table.Th>
              <SortableHeader column="salary" align="right" {...sortProps}>
                Salary (USD)
              </SortableHeader>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data?.data.map((employee) => (
              <Table.Tr key={employee.id}>
                <Table.Td>
                  <Anchor
                    component={Link}
                    to={`/employees/${employee.id}/edit`}
                    size="sm"
                    fw={500}
                    aria-label={`Edit ${employee.full_name}`}
                  >
                    {employee.full_name}
                  </Anchor>
                  <Text size="xs" c="dimmed">
                    {employee.email}
                  </Text>
                </Table.Td>
                <Table.Td>{employee.job_title}</Table.Td>
                <Table.Td>{employee.department}</Table.Td>
                <Table.Td>{employee.country_name}</Table.Td>
                <Table.Td ta="right">{formatMoney(employee.salary, employee.currency_code)}</Table.Td>
                <Table.Td ta="right">{formatMoney(employee.salary_usd, 'USD')}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
      {data && data.data.length === 0 && (
        <Text c="dimmed" ta="center" py="xl">
          No employees match these filters.
        </Text>
      )}
      {pageCount > 1 && <Pagination total={pageCount} value={data?.meta.page ?? 1} onChange={goToPage} />}
    </Stack>
  )
}
