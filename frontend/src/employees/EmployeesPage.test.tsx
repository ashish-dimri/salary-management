import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/render'
import { server } from '../test/server'
import { EmployeesPage } from './EmployeesPage'

const asha = {
  id: 1,
  full_name: 'Asha Rao',
  email: 'asha@acme.test',
  job_title: 'Software Engineer',
  department: 'Engineering',
  country_code: 'IN',
  country_name: 'India',
  currency_code: 'INR',
  salary: 2_500_000,
  salary_usd: 30_000,
  hire_date: '2022-04-01',
}

function serveEmployees(employees = [asha], total = employees.length) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('*/api/v1/employees', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ data: employees, meta: { page: 1, per_page: 25, total } })
    }),
  )
  return requests
}

describe('EmployeesPage', () => {
  it('lists employees with salary in local currency and USD', async () => {
    serveEmployees()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })

    const row = (await screen.findByText('Asha Rao')).closest('tr')!
    expect(within(row).getByText('Software Engineer')).toBeInTheDocument()
    expect(within(row).getByText('Engineering')).toBeInTheDocument()
    expect(within(row).getByText('India')).toBeInTheDocument()
    expect(within(row).getByText('₹2,500,000')).toBeInTheDocument()
    expect(within(row).getByText('$30,000')).toBeInTheDocument()
  })
})
