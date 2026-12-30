/* INFO: This file is the sign-up page for the React app.
It renders the sign-up form and handles the sign-up logic.
It is called from the App.jsx file.
*/

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signUp } from '../api/auth'
import { getErrorMessage } from '../utils/errors'

export default function SignUp() {
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const handleChange = (e) => {
    setFormData({ ...formData,
      [e.target.name]: e.target.value })
  }

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isLoading) return

    setIsLoading(true)

    try {
      await signUp({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      })
      setSuccessMessage('Sign Up successful')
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
      <h1>Sign Up</h1>
      <form className='stack-form' onSubmit={handleSubmit}>
        <label htmlFor='firstName'>First Name</label>
        <input id='firstName' name='firstName' value={formData.firstName} onChange={handleChange} autoComplete='given-name' required />
        <label htmlFor='lastName'>Last Name</label>
        <input id='lastName' name='lastName' value={formData.lastName} onChange={handleChange} autoComplete='family-name' required />
        <label htmlFor='email'>Email</label>
        <input id='email' type='email' name='email' value={formData.email} onChange={handleChange} autoComplete='email' required />
        <label htmlFor='password'>Password</label>
        <input id='password' type='password' name='password' value={formData.password} onChange={handleChange} autoComplete='new-password' />
        <label htmlFor='confirmPassword'>Confirm Password</label>
        <input id='confirmPassword' type='password' name='confirmPassword' value={formData.confirmPassword} onChange={handleChange} autoComplete='new-password' />
        {successMessage && <div className='success-message'>{successMessage}</div>}
        {errorMessage && <div className='error-message'>{errorMessage}</div>}
        <button type='submit' disabled={isLoading}>{isLoading ? 'Signing up...' : 'Sign Up'}</button>
      </form>
      <div className='guest-links'>
        <p>Already have an account? <Link to='/'>Sign In</Link></p>
      </div>
    </main>
  )
}
