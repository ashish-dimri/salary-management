import { Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { SignInPage } from './auth/SignInPage'

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/employees" element={null} />
      </Route>
    </Routes>
  )
}
