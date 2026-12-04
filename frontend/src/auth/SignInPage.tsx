import { Alert, Button, Container, Paper, PasswordInput, Stack, TextInput, Title } from '@mantine/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ApiError, apiRequest } from '../api/client'
import { sessionQueryKey, useCurrentUser } from './session'

export function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  const signIn = useMutation({
    mutationFn: () =>
      apiRequest('/api/v1/session', { method: 'POST', body: { email_address: email, password } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQueryKey })
      navigate('/employees', { replace: true })
    },
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    signIn.mutate()
  }

  if (currentUser) return <Navigate to="/employees" replace />

  return (
    <Container size={420} py="xl">
      <Title order={1} ta="center" mb="lg">
        Sign in
      </Title>
      <Paper withBorder p="lg" radius="md">
        <form onSubmit={handleSubmit}>
          <Stack>
            {signIn.isError && (
              <Alert color="red" role="alert">
                {errorMessage(signIn.error)}
              </Alert>
            )}
            <TextInput label="Email" type="email" required withAsterisk={false} value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
            <PasswordInput label="Password" required withAsterisk={false} value={password} onChange={(e) => setPassword(e.currentTarget.value)} />
            <Button type="submit" loading={signIn.isPending}>
              Sign in
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

function errorMessage(error: Error) {
  if (error instanceof ApiError && typeof error.body === 'object' && error.body && 'error' in error.body) {
    return String(error.body.error)
  }
  return 'Something went wrong. Please try again.'
}
