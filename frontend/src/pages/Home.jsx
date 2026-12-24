import { useEffect, useState } from 'react'
import { getCurrentUser, logout } from '../api/auth'
import { AUTH_CHANGE_EVENT, getAccessToken } from '../api/tokens'

export default function Home() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const accessToken = getAccessToken()
        if (accessToken) {
          const user = await getCurrentUser()
          setUsername(user.username || '')
          setEmail(user.email)
          setIsLoggedIn(true)
        } else {
          setIsLoggedIn(false)
          setUsername('')
          setEmail('')
        }
      } catch {
        setIsLoggedIn(false)
        setUsername('')
        setEmail('')
      }
    }

    checkLogin()
    window.addEventListener(AUTH_CHANGE_EVENT, checkLogin)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, checkLogin)
  }, [])

  const handleLogout = async () => {
    await logout()
  }

  return (
    <div>
      <h1>Home</h1>
      {isLoggedIn ? (
        <>
          <h2>Hi {username} {email}, thanks for logging in!</h2>
          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <h2>Please login to continue</h2>
      )}
    </div>
  )
}
