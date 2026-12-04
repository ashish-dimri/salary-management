import { AppShell, Button, Group, Text, Title } from '@mantine/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink, Outlet, useLocation } from 'react-router'
import { apiRequest } from '../api/client'
import { sessionQueryKey, useCurrentUser } from '../auth/session'

export function AppLayout() {
  const { data: user } = useCurrentUser()
  const queryClient = useQueryClient()
  const { pathname } = useLocation()
  const navLink = (to: string, label: string) => (
    <Button component={NavLink} to={to} size="xs" variant={pathname.startsWith(to) ? 'light' : 'subtle'}>
      {label}
    </Button>
  )

  // Drop every cached query so no employee or salary data stays in memory,
  // then mark the session as signed out so the guard redirects.
  const signOut = useMutation({
    mutationFn: () => apiRequest('/api/v1/session', { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionQueryKey[0] })
      queryClient.setQueryData(sessionQueryKey, null)
    },
  })

  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="lg">
            <Title order={3}>Salary Management</Title>
            <Group gap={4} component="nav">
              {navLink('/employees', 'Employees')}
              {navLink('/insights', 'Insights')}
            </Group>
          </Group>
          <Group gap="sm">
            <Text size="sm">{user?.email_address}</Text>
            <Button variant="subtle" size="xs" onClick={() => signOut.mutate()} loading={signOut.isPending}>
              Sign out
            </Button>
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
