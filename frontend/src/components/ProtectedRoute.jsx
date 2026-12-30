/* INFO: This file is the protected route component for the React app.
It checks if the user is logged in and redirects to the login page if not.
It is called from the Routes component in the App.jsx file.
*/

import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

export default function ProtectedRoute({ children, guestOnly = false }) {
  const { isLoggedIn, isLoading } = useAuth()

  if (isLoading) {
    return (
      <main className='page'>
        <p>Loading...</p>
      </main>
    )
  }

  if (guestOnly && isLoggedIn) {
    return <Navigate to='/' replace />
  }

  if (!guestOnly && !isLoggedIn) {
    return <Navigate to='/login' replace />
  }

  return children
}
