/* INFO: This file is the protected route component for the React app.
It checks if the user is logged in and redirects to the login page if not.
It is called from the Routes component in the App.jsx file.
*/

import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'

export default function ProtectedRoute({ children, guestOnly = false }) {
  const [isLoggedIn, setIsLoggedIn] = useState(hasAuthTokens())

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(hasAuthTokens())
    }

    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState)
  }, [])

  if (guestOnly && isLoggedIn) {
    return <Navigate to='/' replace />
  }

  if (!guestOnly && !isLoggedIn) {
    return <Navigate to='/login' replace />
  }

  return children
}
