/* INFO: This file is the layout component for the React app.
It renders the authenticated header when signed in, and the outlet component.
It is called from the App.jsx file.
*/

import { Outlet } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import Header from './Header'

export default function Layout() {
  const { isSignedIn, isLoading } = useAuth()

  return (
    <div className={`app-shell${isSignedIn ? ' is-authenticated' : ''}`}>
      {!isLoading && isSignedIn ? <Header /> : null}
      <Outlet />
    </div>
  )
}
