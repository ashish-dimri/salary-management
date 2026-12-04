import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/render'
import { server } from '../test/server'
import { InsightsPage } from './InsightsPage'

const overview = { headcount: 10_000, total_payroll_usd: 751_416_074.73, median_salary_usd: 69_885 }

const india = {
  country_code: 'IN',
  country_name: 'India',
  currency_code: 'INR',
  headcount: 2_000,
  min_salary: 300_000,
  max_salary: 9_000_000,
  avg_salary: 2_400_000,
  median_salary: 2_100_000,
  min_salary_usd: 3_600,
  max_salary_usd: 108_000,
  avg_salary_usd: 28_800,
  median_salary_usd: 25_200,
}

const indiaJobTitles = {
  country_code: 'IN',
  currency_code: 'INR',
  job_titles: [
    { job_title: 'Software Engineer', headcount: 400, min_salary: 900_000, avg_salary: 2_700_000, max_salary: 6_000_000 },
  ],
}

const engineering = { department: 'Engineering', headcount: 3_500, payroll_usd: 350_000_000, avg_salary_usd: 100_000 }

const usdDistribution = {
  currency_code: 'USD',
  bands: [
    { min: 0, max: 50_000, headcount: 6_000 },
    { min: 50_000, max: 100_000, headcount: 4_000 },
  ],
}

describe('InsightsPage', () => {
  beforeEach(() => {
    server.use(
      http.get('*/api/v1/insights/overview', () => HttpResponse.json({ data: overview })),
      http.get('*/api/v1/insights/countries', () => HttpResponse.json({ data: [india] })),
      http.get('*/api/v1/insights/departments', () => HttpResponse.json({ data: [engineering] })),
      http.get('*/api/v1/insights/distribution', () => HttpResponse.json({ data: usdDistribution })),
    )
  })

  it('shows organisation-wide headcount, payroll and median salary in USD', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    const headcount = (await screen.findByText('Headcount')).closest('[data-stat]') as HTMLElement
    expect(within(headcount).getByText('10,000')).toBeInTheDocument()
    const payroll = screen.getByText('Annual payroll (USD)').closest('[data-stat]') as HTMLElement
    expect(within(payroll).getByText('$751,416,075')).toBeInTheDocument()
    const median = screen.getByText('Median salary (USD)').closest('[data-stat]') as HTMLElement
    expect(within(median).getByText('$69,885')).toBeInTheDocument()
  })

  it('compares pay by country in local currency and USD', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    const row = (await screen.findByRole('button', { name: 'India' })).closest('tr')!
    expect(within(row).getByText('2,000')).toBeInTheDocument()
    expect(within(row).getByText('₹2,100,000')).toBeInTheDocument()
    expect(within(row).getByText('$25,200')).toBeInTheDocument()
    expect(within(row).getByText('$28,800')).toBeInTheDocument()
    expect(within(row).getByText('₹300,000 – ₹9,000,000')).toBeInTheDocument()
  })

  it('breaks a country down by job title in its local currency', async () => {
    server.use(
      http.get('*/api/v1/insights/countries/IN/job_titles', () => HttpResponse.json({ data: indiaJobTitles })),
    )
    const user = userEvent.setup()
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    await user.click(await screen.findByRole('button', { name: 'India' }))

    expect(await screen.findByRole('heading', { name: 'Job titles in India' })).toBeInTheDocument()
    const row = screen.getByText('Software Engineer').closest('tr')!
    expect(within(row).getByText('400')).toBeInTheDocument()
    expect(within(row).getByText('₹900,000')).toBeInTheDocument()
    expect(within(row).getByText('₹2,700,000')).toBeInTheDocument()
    expect(within(row).getByText('₹6,000,000')).toBeInTheDocument()
  })

  it('shows headcount and payroll by department in USD', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    const row = (await screen.findByText('Engineering')).closest('tr')!
    expect(within(row).getByText('3,500')).toBeInTheDocument()
    expect(within(row).getByText('$350,000,000')).toBeInTheDocument()
    expect(within(row).getByText('$100,000')).toBeInTheDocument()
  })

  it('shows how many employees fall in each salary band across the organisation', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    const chart = await screen.findByRole('list', { name: 'Salary distribution (USD)' })
    const bands = within(chart).getAllByRole('listitem')
    expect(bands.map((band) => band.getAttribute('aria-label'))).toEqual([
      '$0 – $50,000: 6,000 employees',
      '$50,000 – $100,000: 4,000 employees',
    ])
  })

  it('shows the salary distribution for one country in its local currency', async () => {
    server.use(
      http.get('*/api/v1/insights/distribution', ({ request }) =>
        new URL(request.url).searchParams.get('country') === 'IN'
          ? HttpResponse.json({ data: { currency_code: 'INR', bands: [{ min: 0, max: 1_000_000, headcount: 800 }] } })
          : HttpResponse.json({ data: usdDistribution }),
      ),
    )
    const user = userEvent.setup()
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    await user.click(await screen.findByRole('combobox', { name: 'Distribution for' }))
    await user.click(await screen.findByRole('option', { name: 'India' }))

    const chart = await screen.findByRole('list', { name: 'Salary distribution (INR)' })
    expect(within(chart).getByRole('listitem')).toHaveAttribute('aria-label', '₹0 – ₹1,000,000: 800 employees')
  })

  it('says which fixed exchange rates the USD figures use', async () => {
    server.use(
      http.get('*/api/v1/lookups', () =>
        HttpResponse.json({
          data: {
            countries: [{ code: 'IN', name: 'India', currency_code: 'INR', usd_rate: 0.012, rate_as_of: '2026-01-01' }],
            departments: [],
            job_titles: [],
          },
        }),
      ),
    )
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    expect(await screen.findByText('USD figures use fixed exchange rates as of 1 January 2026.')).toBeInTheDocument()
  })

  it('closes the job-title breakdown', async () => {
    server.use(
      http.get('*/api/v1/insights/countries/IN/job_titles', () => HttpResponse.json({ data: indiaJobTitles })),
    )
    const user = userEvent.setup()
    renderWithProviders(<InsightsPage />, { route: '/insights?country=IN' })

    const breakdown = await screen.findByRole('dialog', { name: 'Job titles in India' })
    await user.click(within(breakdown).getByRole('button', { name: 'Close' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('answers pay questions for a chosen group, such as Engineering in the US', async () => {
    const summaryRequests: URLSearchParams[] = []
    server.use(
      http.get('*/api/v1/lookups', () =>
        HttpResponse.json({
          data: {
            countries: [
              { code: 'US', name: 'United States', currency_code: 'USD', usd_rate: 1, rate_as_of: '2026-01-01' },
            ],
            departments: ['Engineering', 'Finance'],
            job_titles: ['Software Engineer'],
          },
        }),
      ),
      http.get('*/api/v1/insights/summary', ({ request }) => {
        summaryRequests.push(new URL(request.url).searchParams)
        return HttpResponse.json({
          data: {
            currency_code: 'USD',
            headcount: 1_000,
            avg_salary: 142_759,
            median_salary: 138_800,
            min_salary: 82_500,
            max_salary: 234_000,
          },
        })
      }),
    )
    const user = userEvent.setup()
    renderWithProviders(<InsightsPage />, { route: '/insights' })

    const group = await screen.findByRole('region', { name: 'Pay for a group' })
    await user.click(within(group).getByRole('combobox', { name: 'Country' }))
    await user.click(await screen.findByRole('option', { name: 'United States' }))
    await user.click(within(group).getByRole('combobox', { name: 'Department' }))
    await user.click(await screen.findByRole('option', { name: 'Engineering' }))

    const average = (await within(group).findByText('Average salary')).closest('[data-stat]') as HTMLElement
    expect(within(average).getByText('$142,759')).toBeInTheDocument()
    expect(within(group).getByText('$138,800')).toBeInTheDocument()
    expect(within(group).getByText('$82,500 – $234,000')).toBeInTheDocument()
    expect(Object.fromEntries(summaryRequests.at(-1)!)).toEqual({ country: 'US', department: 'Engineering' })
    expect(within(group).getByRole('link', { name: 'View these 1,000 employees' })).toHaveAttribute(
      'href',
      '/employees?country=US&department=Engineering',
    )
  })
})
