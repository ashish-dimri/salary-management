import { screen, within } from '@testing-library/react'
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

describe('InsightsPage', () => {
  beforeEach(() => {
    server.use(
      http.get('*/api/v1/insights/overview', () => HttpResponse.json({ data: overview })),
      http.get('*/api/v1/insights/countries', () => HttpResponse.json({ data: [india] })),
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

    const row = (await screen.findByText('India')).closest('tr')!
    expect(within(row).getByText('2,000')).toBeInTheDocument()
    expect(within(row).getByText('₹2,100,000')).toBeInTheDocument()
    expect(within(row).getByText('$25,200')).toBeInTheDocument()
    expect(within(row).getByText('$28,800')).toBeInTheDocument()
    expect(within(row).getByText('₹300,000 – ₹9,000,000')).toBeInTheDocument()
  })
})
