import { useState } from 'react'
import { register } from '../api/auth'
import { getErrorMessage } from '../utils/errors'

export default function Register() {
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [formData, setFormData] = useState({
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
      await register({
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      })
      setSuccessMessage('Registration successful')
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
    <div>
      <h2>Register</h2><br />
      <form onSubmit={handleSubmit}>
        <label htmlFor='email'>Email</label><br />
        <input type='email' name='email' value={formData.email} onChange={handleChange} />
        <br /><br />
        <label htmlFor='password'>Password</label><br />
        <input type='password' name='password' value={formData.password} onChange={handleChange} />
        <br /><br />
        <label htmlFor='confirmPassword'>Confirm Password</label><br />
        <input type='password' name='confirmPassword' value={formData.confirmPassword} onChange={handleChange} />
        <br /><br />
        {successMessage && <div style={{color: 'green'}} className='success-message'>{successMessage}</div>}
        {errorMessage && <div style={{color: 'red'}} className='error-message'>{errorMessage}</div>}
        <br /><br />
        <button type='submit' disabled={isLoading}>Register</button><br />
      </form>
    </div>
  )
}
