import { Stack, Table, Text, Title } from '@mantine/core'
import { formatMoney } from '../lib/format'
import { useEmployees } from './api'

export function EmployeesPage() {
  const { data } = useEmployees({})

  return (
    <Stack>
      <Title order={2}>Employees</Title>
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
    </Stack>
  )
}
