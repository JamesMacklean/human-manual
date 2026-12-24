import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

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

    if(isLoading) return;

    setIsLoading(true)

    try {
        const response = await axios.post('http://localhost:8000/api/login/', {
            email: formData.email,
            password: formData.password,
        })
        console.log('Login successful')
        console.log(response.data)
        setSuccessMessage('Login successful')
        setErrorMessage('')
        localStorage.setItem('access_token', response.data.tokens.access)
        localStorage.setItem('refresh_token', response.data.tokens.refresh)
        console.log(response.data.tokens.access)
        console.log(response.data.tokens.refresh)

        navigate('/')

    } catch (error) {
        console.log(error.response.data)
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