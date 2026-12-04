import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/render'
import { server } from '../test/server'
import { EmployeeFormPage } from './EmployeeFormPage'

const lookups = {
  countries: [
    { code: 'IN', name: 'India', currency_code: 'INR', usd_rate: 0.012, rate_as_of: '2026-01-01' },
    { code: 'US', name: 'United States', currency_code: 'USD', usd_rate: 1, rate_as_of: '2026-01-01' },
  ],
  departments: ['Engineering'],
  job_titles: ['Software Engineer'],
}

function renderForm(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/employees/new" element={<EmployeeFormPage />} />
      <Route path="/employees/:id/edit" element={<EmployeeFormPage />} />
      <Route path="/employees" element={<h1>Employee list</h1>} />
    </Routes>,
    { route },
  )
}

describe('EmployeeFormPage', () => {
  beforeEach(() => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: lookups })))
  })

  it('adds an employee and returns to the list', async () => {
    let created: unknown
    server.use(
      http.post('*/api/v1/employees', async ({ request }) => {
        created = await request.json()
        return HttpResponse.json({ data: { id: 7 } }, { status: 201 })
      }),
    )
    const user = userEvent.setup()

    renderForm('/employees/new')
    await user.type(await screen.findByLabelText('Full name'), 'Asha Rao')
    await user.type(screen.getByLabelText('Email'), 'asha@acme.test')
    await user.type(screen.getByRole('combobox', { name: 'Job title' }), 'Software Engineer')
    await user.type(screen.getByRole('combobox', { name: 'Department' }), 'Engineering')
    await user.click(screen.getByRole('combobox', { name: 'Country' }))
    await user.click(await screen.findByRole('option', { name: 'India' }))
    await user.type(screen.getByLabelText(/Annual salary/), '2500000')
    await user.type(screen.getByLabelText('Hire date'), '2022-04-01')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { name: 'Employee list' })).toBeInTheDocument()
    expect(created).toEqual({
      employee: {
        full_name: 'Asha Rao',
        email: 'asha@acme.test',
        job_title: 'Software Engineer',
        department: 'Engineering',
        country_code: 'IN',
        salary: 2500000,
        hire_date: '2022-04-01',
      },
    })
  })
})

describe('EmployeeFormPage validation', () => {
  beforeEach(() => {
    server.use(http.get('*/api/v1/lookups', () => HttpResponse.json({ data: lookups })))
  })

  it('shows the API validation errors next to each field', async () => {
    server.use(
      http.post('*/api/v1/employees', () =>
        HttpResponse.json(
          { errors: { email: ['Email is invalid'], salary: ['Salary must be greater than 0'] } },
          { status: 422 },
        ),
      ),
    )
    const user = userEvent.setup()

    renderForm('/employees/new')
    await user.click(await screen.findByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Email is invalid')).toBeInTheDocument()
    expect(screen.getByText('Salary must be greater than 0')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('EmployeeFormPage editing', () => {
  beforeEach(() => {
    server.use(
      http.get('*/api/v1/lookups', () => HttpResponse.json({ data: lookups })),
      http.get('*/api/v1/employees/7', () =>
        HttpResponse.json({
          data: {
            id: 7,
            full_name: 'Asha Rao',
            email: 'asha@acme.test',
            job_title: 'Software Engineer',
            department: 'Engineering',
            country_code: 'IN',
            country_name: 'India',
            currency_code: 'INR',
            salary: 2500000,
            salary_usd: 30000,
            hire_date: '2022-04-01',
          },
        }),
      ),
    )
  })

  it('loads the employee and saves a salary change', async () => {
    let patched: unknown
    server.use(
      http.patch('*/api/v1/employees/7', async ({ request }) => {
        patched = await request.json()
        return HttpResponse.json({ data: { id: 7 } })
      }),
    )
    const user = userEvent.setup()

    renderForm('/employees/7/edit')
    expect(await screen.findByRole('heading', { name: 'Edit Asha Rao' })).toBeInTheDocument()
    const salary = await screen.findByLabelText('Annual salary (INR)')
    expect(salary).toHaveValue('2,500,000')

    await user.clear(salary)
    await user.type(salary, '2800000')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { name: 'Employee list' })).toBeInTheDocument()
    expect(patched).toMatchObject({ employee: { full_name: 'Asha Rao', salary: 2800000 } })
  })

  it('returns to the list as soon as the save succeeds, without waiting for data to reload', async () => {
    let saved = false
    server.use(
      http.patch('*/api/v1/employees/7', () => {
        saved = true
        return HttpResponse.json({ data: { id: 7 } })
      }),
      http.get('*/api/v1/employees/7', async () => {
        if (saved) await delay('infinite')
        return undefined
      }),
      http.get('*/api/v1/lookups', async () => {
        if (saved) await delay('infinite')
        return HttpResponse.json({ data: lookups })
      }),
    )
    const user = userEvent.setup()

    renderForm('/employees/7/edit')
    await screen.findByRole('heading', { name: 'Edit Asha Rao' })
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { name: 'Employee list' })).toBeInTheDocument()
  })

  it('deletes the employee after confirmation', async () => {
    let deleted = false
    server.use(
      http.delete('*/api/v1/employees/7', () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const user = userEvent.setup()

    renderForm('/employees/7/edit')
    await user.click(await screen.findByRole('button', { name: 'Delete employee' }))
    expect(deleted).toBe(false)

    const dialog = await screen.findByRole('dialog', { name: 'Delete Asha Rao?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(await screen.findByRole('heading', { name: 'Employee list' })).toBeInTheDocument()
    expect(deleted).toBe(true)
  })

  it('never asks the API for an employee it has just deleted', async () => {
    let deleted = false
    let requestsAfterDelete = 0
    server.use(
      http.delete('*/api/v1/employees/7', () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
      http.get('*/api/v1/employees/7', () => {
        if (!deleted) return undefined
        requestsAfterDelete += 1
        return HttpResponse.json({ error: 'Not found' }, { status: 404 })
      }),
    )
    const user = userEvent.setup()

    renderForm('/employees/7/edit')
    await user.click(await screen.findByRole('button', { name: 'Delete employee' }))
    const dialog = await screen.findByRole('dialog', { name: 'Delete Asha Rao?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(await screen.findByRole('heading', { name: 'Employee list' })).toBeInTheDocument()
    expect(requestsAfterDelete).toBe(0)
  })
})
