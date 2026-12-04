import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('shows the total and moves between pages', async () => {
    const requests = serveEmployees([asha], 60)
    const user = userEvent.setup()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })

    expect(await screen.findByText('60 employees')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '2' }))

    await waitFor(() => expect(requests.at(-1)?.get('page')).toBe('2'))
  })

  it('searches by name or email', async () => {
    const requests = serveEmployees()
    const user = userEvent.setup()

    renderWithProviders(<EmployeesPage />, { route: '/employees?page=3' })
    await user.type(await screen.findByLabelText('Search'), 'asha')

    await waitFor(() => expect(requests.at(-1)?.get('q')).toBe('asha'))
    expect(requests.at(-1)?.get('page')).toBeNull()
  })
})
