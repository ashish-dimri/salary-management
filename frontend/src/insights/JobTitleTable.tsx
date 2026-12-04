import { Table } from '@mantine/core'
import { formatMoney } from '../lib/format'
import type { CountryJobTitles } from './api'

// Same role, same market, same currency: the comparison HR uses to spot
// people paid out of line with their peers.
export function JobTitleTable({ breakdown }: { breakdown: CountryJobTitles }) {
  const money = (amount: number) => formatMoney(amount, breakdown.currency_code)

  return (
    <Table.ScrollContainer minWidth={600}>
      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Job title</Table.Th>
            <Table.Th ta="right">Employees</Table.Th>
            <Table.Th ta="right">Lowest</Table.Th>
            <Table.Th ta="right">Average</Table.Th>
            <Table.Th ta="right">Highest</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {breakdown.job_titles.map((row) => (
            <Table.Tr key={row.job_title}>
              <Table.Td>{row.job_title}</Table.Td>
              <Table.Td ta="right">{row.headcount.toLocaleString('en-US')}</Table.Td>
              <Table.Td ta="right">{money(row.min_salary)}</Table.Td>
              <Table.Td ta="right">{money(row.avg_salary)}</Table.Td>
              <Table.Td ta="right">{money(row.max_salary)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
