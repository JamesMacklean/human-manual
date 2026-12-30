/* INFO: This file is the shared auth state for the React app.
It loads the current user once and exposes session data to the rest of the UI.
It is called from the main.jsx file.
*/

import { useEffect, useMemo, useState } from 'react'
import { getCurrentUser } from '../api/auth'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const syncAuthState = async () => {
      if (!hasAuthTokens()) {
        setUser(null)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    syncAuthState()
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState)
  }, [])

  const value = useMemo(() => ({
    user,
    isSignedIn: Boolean(user),
    isLoading,
    replaceUser: setUser,
  }), [user, isLoading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
