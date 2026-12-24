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
    <div>
      <h2>Login</h2><br />
      <form onSubmit={handleSubmit}>
        <label htmlFor='email'>Email</label><br />
        <input type='email' name='email' value={formData.email} onChange={handleChange} />
        <br /><br />
        <label htmlFor='password'>Password</label><br />
        <input type='password' name='password' value={formData.password} onChange={handleChange} />
        <br /><br />
        {successMessage && <div style={{color: 'green'}} className='success-message'>{successMessage}</div>}
        {errorMessage && <div style={{color: 'red'}} className='error-message'>{errorMessage}</div>}
        <br /><br />
        <button type='submit'>Login</button><br />
      </form>
    </div>
  )
}
