/* INFO: This file is the protected route component for the React app.
It checks if the user is signed in. Guests see guestElement if given, or are redirected to '/'.
It is called from the Routes component in the App.jsx file.
*/

import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

export default function ProtectedRoute({ children, guestOnly = false, guestElement = null }) {
  const { isSignedIn, isLoading } = useAuth()

  if (isLoading) {
    return (
      <main className='page'>
        <p>Loading...</p>
      </main>
    )
  }

  if (guestOnly && isSignedIn) {
    return <Navigate to='/' replace />
  }

  if (!guestOnly && !isSignedIn) {
    return guestElement ?? <Navigate to='/' replace />
  }

  return children
}
