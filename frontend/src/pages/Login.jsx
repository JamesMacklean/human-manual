/* INFO: This file is the login page for the React app.
It renders the login form and handles the login logic.
It is called from the App.jsx file.
*/

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { getErrorMessage } from '../utils/errors'

export default function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isLoading) return

    setIsLoading(true)

    try {
      await login(formData.email, formData.password)
      setSuccessMessage('Login successful')
      setErrorMessage('')
      navigate('/')
    } catch (error) {
      setSuccessMessage('')
      if (error.response && error.response.data) {
        setErrorMessage(getErrorMessage(error.response.data))
      } else {
        setErrorMessage('An unknown error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className='page'>
      <h1>Login</h1>
      <form className='stack-form' onSubmit={handleSubmit}>
        <label htmlFor='email'>Email</label>
        <input id='email' type='email' name='email' value={formData.email} onChange={handleChange} autoComplete='email' />
        <label htmlFor='password'>Password</label>
        <input id='password' type='password' name='password' value={formData.password} onChange={handleChange} autoComplete='current-password' />
        {successMessage && <div className='success-message'>{successMessage}</div>}
        {errorMessage && <div className='error-message'>{errorMessage}</div>}
        <button type='submit' disabled={isLoading}>{isLoading ? 'Logging in...' : 'Login'}</button>
      </form>
    </main>
  )
}
