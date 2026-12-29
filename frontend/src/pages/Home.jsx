/* INFO: This file is the home page for the React app.
It renders the guest landing or the signed-in home page.
It is called from the App.jsx file.
*/

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentUser } from '../api/auth'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'

function getDisplayName(account) {
  return account.username || account.first_name
}

export default function Home() {
  const [account, setAccount] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadAccount = async () => {
      setIsLoading(true)
      try {
        if (!hasAuthTokens()) {
          setIsLoggedIn(false)
          setAccount(null)
          return
        }

        const user = await getCurrentUser()
        setAccount(user)
        setIsLoggedIn(true)
      } catch {
        setIsLoggedIn(false)
        setAccount(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadAccount()
    window.addEventListener(AUTH_CHANGE_EVENT, loadAccount)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, loadAccount)
  }, [])

  if (isLoading) {
    return (
      <main className='page'>
        <p>Loading...</p>
      </main>
    )
  }

  if (!isLoggedIn) {
    return (
      <main className='page guest-home'>
        <h1>Human Manual</h1>
        <p className='lede'>Log in to view and edit your private account.</p>
        <div className='actions'>
          <Link className='button' to='/login'>Login</Link>
          <Link className='button button-secondary' to='/register'>Register</Link>
        </div>
      </main>
    )
  }

  const displayName = getDisplayName(account)

  return (
    <main className='page'>
      <h1>Home</h1>
      <p className='lede'>
        {displayName ? `Welcome back, ${displayName}.` : 'Welcome back.'}
      </p>
    </main>
  )
}
