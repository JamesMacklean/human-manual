/* INFO: This file is the layout component for the React app.
It renders the navigation bar and the outlet component.
It is called from the App.jsx file.
*/

import { useEffect, useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { logout } from '../api/auth'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'

export default function Layout() {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(hasAuthTokens())

  useEffect(() => {
    const syncAuthState = () => {
      setIsLoggedIn(hasAuthTokens())
    }

    window.addEventListener(AUTH_CHANGE_EVENT, syncAuthState)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuthState)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className='app-shell'>
      <nav className='site-nav'>
        <Link className='brand' to='/'>Human Manual</Link>
        <ul>
          <li>
            <Link to='/'>Home</Link>
          </li>
          {isLoggedIn ? (
            <li>
              <button type='button' onClick={handleLogout}>Logout</button>
            </li>
          ) : (
            <>
              <li>
                <Link to='/login'>Login</Link>
              </li>
              <li>
                <Link to='/register'>Register</Link>
              </li>
            </>
          )}
        </ul>
      </nav>
      <Outlet />
    </div>
  )
}
