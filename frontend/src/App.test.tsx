import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import App from './App'
import { renderWithProviders } from './test/render'
import { server } from './test/server'

const signedOut = () =>
  server.use(http.get('*/api/v1/session', () => HttpResponse.json({ error: 'Not signed in' }, { status: 401 })))

const signedIn = () =>
  server.use(http.get('*/api/v1/session', () => HttpResponse.json({ data: { email_address: 'hr@acme.test' } })))

describe('App authentication', () => {
  it('sends a signed-out visitor to the sign-in page', async () => {
    signedOut()

    renderWithProviders(<App />, { route: '/employees' })

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows a signed-in user the app with their email', async () => {
    signedIn()

    renderWithProviders(<App />, { route: '/employees' })

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
    expect(screen.getByText('hr@acme.test')).toBeInTheDocument()
  })
})
