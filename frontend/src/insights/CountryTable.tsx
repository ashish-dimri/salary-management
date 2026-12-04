import { Anchor, Table } from '@mantine/core'
import { formatMoney } from '../lib/format'
import type { CountryStats } from './api'

// Medians and ranges in the country's own currency (what HR negotiates in),
// with USD columns so countries can be compared side by side.
type Props = {
  countries: CountryStats[]
  onSelect: (countryCode: string) => void
}

export function CountryTable({ countries, onSelect }: Props) {
  return (
    <Table.ScrollContainer minWidth={800}>
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Country</Table.Th>
            <Table.Th ta="right">Employees</Table.Th>
            <Table.Th ta="right">Median salary</Table.Th>
            <Table.Th ta="right">Median (USD)</Table.Th>
            <Table.Th ta="right">Average (USD)</Table.Th>
            <Table.Th ta="right">Salary range</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {countries.map((country) => (
            <Table.Tr key={country.country_code}>
              <Table.Td>
                <Anchor component="button" size="sm" onClick={() => onSelect(country.country_code)}>
                  {country.country_name}
                </Anchor>
              </Table.Td>
              <Table.Td ta="right">{country.headcount.toLocaleString('en-US')}</Table.Td>
              <Table.Td ta="right">{formatMoney(country.median_salary, country.currency_code)}</Table.Td>
              <Table.Td ta="right">{formatMoney(country.median_salary_usd, 'USD')}</Table.Td>
              <Table.Td ta="right">{formatMoney(country.avg_salary_usd, 'USD')}</Table.Td>
              <Table.Td ta="right">
                {formatMoney(country.min_salary, country.currency_code)} –{' '}
                {formatMoney(country.max_salary, country.currency_code)}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
