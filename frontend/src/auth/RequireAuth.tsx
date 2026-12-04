import { Center, Loader } from '@mantine/core'
import { Navigate, Outlet } from 'react-router'
import { useCurrentUser } from './session'

// Guards the app's pages: signed-out visitors go to the sign-in page.
export function RequireAuth() {
  const { data: user, isPending } = useCurrentUser()

  if (isPending) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    )
  }

  return user ? <Outlet /> : <Navigate to="/sign-in" replace />
}
