import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/render'
import { server } from '../test/server'
import { InsightsPage } from './InsightsPage'

const overview = { headcount: 10_000, total_payroll_usd: 751_416_074.73, median_salary_usd: 69_885 }

describe('InsightsPage', () => {
  beforeEach(() => {
    server.use(http.get('*/api/v1/insights/overview', () => HttpResponse.json({ data: overview })))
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
})
