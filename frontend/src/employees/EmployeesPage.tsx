import { Group, Pagination, Stack, Table, Text, TextInput, Title } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { formatMoney } from '../lib/format'
import { useEmployees } from './api'

export function EmployeesPage() {
  // List state lives in the URL, so a filtered view can be bookmarked,
  // shared, and survives a refresh or the back button.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = Object.fromEntries(searchParams)
  const { data } = useEmployees(query)

  const total = data?.meta.total ?? 0
  const pageCount = data ? Math.ceil(total / data.meta.per_page) : 0
  const goToPage = (page: number) => setSearchParams({ ...query, page: String(page) })

  // Changing what is shown starts again from page 1; empty values are dropped.
  const updateQuery = (changes: Record<string, string | null>) => {
    const next: Record<string, string> = { ...query, ...changes } as Record<string, string>
    delete next.page
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)))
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
        <Text c="dimmed">{total.toLocaleString('en-US')} employees</Text>
      </Group>
      <TextInput
        label="Search"
        placeholder="Name or email"
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        maw={360}
      />
      <Table.ScrollContainer minWidth={900}>
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Job title</Table.Th>
              <Table.Th>Department</Table.Th>
              <Table.Th>Country</Table.Th>
              <Table.Th ta="right">Salary</Table.Th>
              <Table.Th ta="right">Salary (USD)</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data?.data.map((employee) => (
              <Table.Tr key={employee.id}>
                <Table.Td>
                  <Text size="sm" fw={500}>
                    {employee.full_name}
                  </Text>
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
      {pageCount > 1 && <Pagination total={pageCount} value={data?.meta.page ?? 1} onChange={goToPage} />}
    </Stack>
  )
}
