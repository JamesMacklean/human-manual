import { Navigate } from 'react-router-dom'
import { hasAuthTokens } from '../api/tokens'

export default function ProtectedRoute({ children, guestOnly = false }) {
  const isLoggedIn = hasAuthTokens()

  if (guestOnly && isLoggedIn) {
    return <Navigate to='/' replace />
  }

  if (!guestOnly && !isLoggedIn) {
    return <Navigate to='/login' replace />
  }

  return children
}
