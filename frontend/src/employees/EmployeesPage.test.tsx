import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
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

const lookups = {
  countries: [
    { code: 'IN', name: 'India', currency_code: 'INR', usd_rate: 0.012, rate_as_of: '2026-01-01' },
    { code: 'US', name: 'United States', currency_code: 'USD', usd_rate: 1, rate_as_of: '2026-01-01' },
  ],
  departments: ['Engineering', 'Finance'],
  job_titles: ['Accountant', 'Software Engineer'],
}

describe('EmployeesPage', () => {
  beforeEach(() => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: lookups })))
  })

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

  it('links to adding an employee and to editing each one', async () => {
    serveEmployees()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })

    expect(await screen.findByRole('link', { name: 'Add employee' })).toHaveAttribute('href', '/employees/new')
    expect(await screen.findByRole('link', { name: 'Edit Asha Rao' })).toHaveAttribute('href', '/employees/1/edit')
  })

  it('says so when no employees match', async () => {
    serveEmployees([])

    renderWithProviders(<EmployeesPage />, { route: '/employees?q=nobody' })

    expect(await screen.findByText('No employees match these filters.')).toBeInTheDocument()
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

  it.each([
    ['Country', 'India', 'country', 'IN'],
    ['Department', 'Finance', 'department', 'Finance'],
    ['Job title', 'Accountant', 'job_title', 'Accountant'],
  ])('filters by %s', async (label, option, param, value) => {
    const requests = serveEmployees()
    const user = userEvent.setup()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await user.click(await screen.findByRole('combobox', { name: label }))
    await user.click(await screen.findByRole('option', { name: option }))

    await waitFor(() => expect(requests.at(-1)?.get(param)).toBe(value))
  })

  it('sorts by name, job title, department and country', async () => {
    const requests = serveEmployees()
    const user = userEvent.setup()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    for (const [header, column] of [
      ['Name', 'full_name'],
      ['Job title', 'job_title'],
      ['Department', 'department'],
      ['Country', 'country'],
    ]) {
      await user.click(await screen.findByRole('button', { name: header }))
      await waitFor(() => expect(requests.at(-1)?.get('sort')).toBe(column))
    }
  })

  it('sorts by USD salary, toggling direction', async () => {
    const requests = serveEmployees()
    const user = userEvent.setup()

    renderWithProviders(<EmployeesPage />, { route: '/employees' })
    await user.click(await screen.findByRole('button', { name: /Salary \(USD\)/ }))
    await waitFor(() => expect(requests.at(-1)?.get('sort')).toBe('salary'))
    expect(requests.at(-1)?.get('direction')).toBe('asc')

    await user.click(screen.getByRole('button', { name: /Salary \(USD\)/ }))
    await waitFor(() => expect(requests.at(-1)?.get('direction')).toBe('desc'))
  })
})
