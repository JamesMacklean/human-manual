/* INFO: This file is the sign-in page for the React app.
It is shown to guests at '/' and renders the sign-in form and handles the sign-in logic.
It is called from the App.jsx file.
*/

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signIn } from '../api/auth'
import { getErrorMessage } from '../utils/errors'

export default function SignIn() {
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
      await signIn(formData.email, formData.password)
      setSuccessMessage('Sign In successful')
      setErrorMessage('')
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
      <h1>Sign In</h1>
      <form className='stack-form' onSubmit={handleSubmit}>
        <label htmlFor='email'>Email</label>
        <input id='email' type='email' name='email' value={formData.email} onChange={handleChange} autoComplete='email' />
        <label htmlFor='password'>Password</label>
        <input id='password' type='password' name='password' value={formData.password} onChange={handleChange} autoComplete='current-password' />
        {successMessage && <div className='success-message'>{successMessage}</div>}
        {errorMessage && <div className='error-message'>{errorMessage}</div>}
        <button type='submit' disabled={isLoading}>{isLoading ? 'Signing in...' : 'Sign In'}</button>
      </form>
      <div className='guest-links'>
        <p>Don't have an account? <Link to='/sign-up'>Sign Up</Link></p>
      </div>
    </main>
  )
}
