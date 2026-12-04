import { AppShell, Group, Text, Title } from '@mantine/core'
import { Outlet } from 'react-router'
import { useCurrentUser } from '../auth/session'

export function AppLayout() {
  const { data: user } = useCurrentUser()

  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={3}>Salary Management</Title>
          <Text size="sm">{user?.email_address}</Text>
        </Group>
      </AppShell.Header>
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
