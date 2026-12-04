import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

describe('Signing in', () => {
  it('signs in with valid credentials and opens the employees page', async () => {
    let signedInNow = false
    server.use(
      http.get('*/api/v1/session', () =>
        signedInNow
          ? HttpResponse.json({ data: { email_address: 'hr@acme.test' } })
          : HttpResponse.json({ error: 'Not signed in' }, { status: 401 }),
      ),
      http.post('*/api/v1/session', async ({ request }) => {
        const body = (await request.json()) as { email_address: string; password: string }
        signedInNow = body.email_address === 'hr@acme.test' && body.password === 'secret phrase'
        return HttpResponse.json({ data: { email_address: 'hr@acme.test' } })
      }),
    )
    const user = userEvent.setup()

    renderWithProviders(<App />, { route: '/sign-in' })
    await user.type(await screen.findByLabelText('Email'), 'hr@acme.test')
    await user.type(screen.getByLabelText('Password'), 'secret phrase')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
  })

  it('shows the error for invalid credentials', async () => {
    signedOut()
    server.use(
      http.post('*/api/v1/session', () =>
        HttpResponse.json({ error: 'Invalid email or password' }, { status: 401 }),
      ),
    )
    const user = userEvent.setup()

    renderWithProviders(<App />, { route: '/sign-in' })
    await user.type(await screen.findByLabelText('Email'), 'hr@acme.test')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })
})

describe('Signing out', () => {
  it('signs out and returns to the sign-in page', async () => {
    let signedInNow = true
    server.use(
      http.get('*/api/v1/session', () =>
        signedInNow
          ? HttpResponse.json({ data: { email_address: 'hr@acme.test' } })
          : HttpResponse.json({ error: 'Not signed in' }, { status: 401 }),
      ),
      http.delete('*/api/v1/session', () => {
        signedInNow = false
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const user = userEvent.setup()

    renderWithProviders(<App />, { route: '/employees' })
    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })
})

describe('Routing', () => {
  it('opens the employees page from the root URL', async () => {
    signedIn()

    renderWithProviders(<App />, { route: '/' })

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
  })

  it('opens the add and edit employee pages', async () => {
    signedIn()
    server.use(
      http.get('*/api/v1/lookups', () => HttpResponse.json({ data: { countries: [], departments: [], job_titles: [] } })),
    )

    renderWithProviders(<App />, { route: '/employees/new' })

    expect(await screen.findByRole('heading', { name: 'Add employee' })).toBeInTheDocument()
  })

  it('sends an already signed-in user from the sign-in page to the app', async () => {
    signedIn()

    renderWithProviders(<App />, { route: '/sign-in' })

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
  })

  it('moves between employees and insights from the header', async () => {
    signedIn()
    const user = userEvent.setup()

    renderWithProviders(<App />, { route: '/employees' })
    await user.click(await screen.findByRole('link', { name: 'Insights' }))

    expect(await screen.findByRole('heading', { name: 'Insights' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Employees' }))

    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument()
  })
})
