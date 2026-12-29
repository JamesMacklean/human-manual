/* INFO: This file is the layout component for the React app.
It renders the authenticated header when signed in, and the outlet component.
It is called from the App.jsx file.
*/

import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'
import Header from './Header'

export default function Layout() {
  const [isLoggedIn, setIsLoggedIn] = useState(hasAuthTokens())

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(hasAuthTokens())
    }

    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState)
  }, [])

  return (
    <div className={`app-shell${isLoggedIn ? ' is-authenticated' : ''}`}>
      {isLoggedIn ? <Header /> : null}
      <Outlet />
    </div>
  )
}
