import React, {useState, useEffect} from 'react'
import axios from 'axios'
export default function Home() {

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const access_token = localStorage.getItem('access_token')
        if (access_token) {
          const response = await axios.get('http://localhost:8000/api/user/', {
            headers: {
              'Authorization': `Bearer ${access_token}`
            }
          })
          console.log(response.data)
          setUsername(response.data.username)
          setEmail(response.data.email)
          setIsLoggedIn(true)
        } else {
          setIsLoggedIn(false)
          setUsername('')
          setEmail('')
        }
      } catch (error) {
        console.log(error)
        console.log(error.response.data)
        setIsLoggedIn(false)
        setUsername('')
        setEmail('')
      }
    }

    checkLogin()
  }, [])
  
  const clearSession = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setIsLoggedIn(false)
    setUsername('')
    setEmail('')
  }

  const handleLogout = async () => {
    try {
      const access_token = localStorage.getItem('access_token')
      const refresh_token = localStorage.getItem('refresh_token')
      console.log(access_token)
      console.log(refresh_token)
      if (refresh_token) {
        const response = await axios.post('http://localhost:8000/api/logout/', {
          'refresh': refresh_token
        }, {
          headers: {
            'Authorization': `Bearer ${access_token}`
          }
        })
        console.log(response.data)
      }
    } catch (error) {
      console.log(error)
      console.log(error.response?.data)
    } finally {
      clearSession()
    }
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