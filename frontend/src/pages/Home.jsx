/* INFO: This file is the home page for the React app.
It renders the signed-in home page. Guests see the sign-in page at this URL instead.
It is called from the App.jsx file.
*/

import { useAuth } from '../auth/auth-context'
import { getDisplayName } from '../utils/account'

export default function Home() {
  const { user } = useAuth()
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
