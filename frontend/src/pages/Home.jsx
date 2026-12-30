/* INFO: This file is the home page for the React app.
It renders the guest landing or the signed-in home page.
It is called from the App.jsx file.
*/

import { Link } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import { getDisplayName } from '../utils/account'

export default function Home() {
  const { user, isLoggedIn, isLoading } = useAuth()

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

  const displayName = getDisplayName(user)

  return (
    <main className='page'>
      <h1>Home</h1>
      <p className='lede'>
        {displayName ? `Welcome back, ${displayName}.` : 'Welcome back.'}
      </p>
    </main>
  )
}
