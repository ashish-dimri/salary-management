import { Table } from '@mantine/core'
import { formatMoney } from '../lib/format'
import type { DepartmentStats } from './api'

// Departments span countries, so their costs are compared in USD.
export function DepartmentTable({ departments }: { departments: DepartmentStats[] }) {
  return (
    <Table.ScrollContainer minWidth={500}>
      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Department</Table.Th>
            <Table.Th ta="right">Employees</Table.Th>
            <Table.Th ta="right">Payroll (USD)</Table.Th>
            <Table.Th ta="right">Average (USD)</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {departments.map((row) => (
            <Table.Tr key={row.department}>
              <Table.Td>{row.department}</Table.Td>
              <Table.Td ta="right">{row.headcount.toLocaleString('en-US')}</Table.Td>
              <Table.Td ta="right">{formatMoney(row.payroll_usd, 'USD')}</Table.Td>
              <Table.Td ta="right">{formatMoney(row.avg_salary_usd, 'USD')}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
