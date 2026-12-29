/* INFO: This file is the home page for the React app.
It renders the home page and handles the home logic.
It is called from the App.jsx file.
*/

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentUser, updateCurrentUser } from '../api/auth'
import { AUTH_CHANGE_EVENT, hasAuthTokens } from '../api/tokens'
import { COUNTRIES, getCountryName } from '../data/countries'
import { getErrorMessage } from '../utils/errors'

const EMPTY_FORM = {
  username: '',
  first_name: '',
  last_name: '',
  bio: '',
  birthday: '',
  country: '',
}

function accountToForm(account) {
  return {
    username: account.username || '',
    first_name: account.first_name || '',
    last_name: account.last_name || '',
    bio: account.bio || '',
    birthday: account.birthday || '',
    country: account.country || '',
  }
}

function getDisplayName(account) {
  return account.username || account.first_name
}

function formatBirthday(value) {
  if (!value) {
    return 'Not set'
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString()
}

export default function Home() {
  const [account, setAccount] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const loadAccount = async () => {
      setIsLoading(true)
      try {
        if (!hasAuthTokens()) {
          setIsLoggedIn(false)
          setAccount(null)
          setFormData(EMPTY_FORM)
          setIsEditing(false)
          return
        }

        const user = await getCurrentUser()
        setAccount(user)
        setFormData(accountToForm(user))
        setIsLoggedIn(true)
        setErrorMessage('')
      } catch {
        setIsLoggedIn(false)
        setAccount(null)
        setFormData(EMPTY_FORM)
        setIsEditing(false)
      } finally {
        setIsLoading(false)
      }
    }

    loadAccount()
    window.addEventListener(AUTH_CHANGE_EVENT, loadAccount)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, loadAccount)
  }, [])

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  const handleEdit = () => {
    setFormData(accountToForm(account))
    setIsEditing(true)
    setSuccessMessage('')
    setErrorMessage('')
  }

  const handleCancel = () => {
    setFormData(accountToForm(account))
    setIsEditing(false)
    setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSaving) return

    setIsSaving(true)
    try {
      const updated = await updateCurrentUser({
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
        bio: formData.bio,
        birthday: formData.birthday || null,
        country: formData.country,
      })
      setAccount(updated)
      setFormData(accountToForm(updated))
      setIsEditing(false)
      setSuccessMessage('Account saved')
      setErrorMessage('')
    } catch (error) {
      setSuccessMessage('')
      if (error.response && error.response.data) {
        setErrorMessage(getErrorMessage(error.response.data))
      } else {
        setErrorMessage('An unknown error occurred')
      }
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <main className='page'>
        <p>Loading account...</p>
      </main>
    )
  }

  if (!isLoggedIn) {
    return (
      <main className='page'>
        <h1>Human Manual</h1>
        <p className='lede'>Log in to view and edit your private account.</p>
        <div className='actions'>
          <Link className='button' to='/login'>Login</Link>
          <Link className='button button-secondary' to='/register'>Register</Link>
        </div>
      </main>
    )
  }

  const displayName = getDisplayName(account)

  return (
    <main className='page'>
      <h1>Your account</h1>
      <p className='lede'>
        {displayName ? `Hi ${displayName}. ` : ''}
        This information stays private.
      </p>

      {successMessage && <div className='success-message'>{successMessage}</div>}
      {errorMessage && <div className='error-message'>{errorMessage}</div>}

      {isEditing ? (
        <form className='stack-form' onSubmit={handleSubmit}>
          <label htmlFor='username'>Username</label>
          <input
            id='username'
            name='username'
            value={formData.username}
            onChange={handleChange}
            autoComplete='username'
            maxLength={150}
          />
          <p className='field-hint'>Optional unique handle. Letters, digits, and @/./+/-/_ only.</p>

          <label htmlFor='first_name'>First Name</label>
          <input
            id='first_name'
            name='first_name'
            value={formData.first_name}
            onChange={handleChange}
            autoComplete='given-name'
            required
          />

          <label htmlFor='last_name'>Last Name</label>
          <input
            id='last_name'
            name='last_name'
            value={formData.last_name}
            onChange={handleChange}
            autoComplete='family-name'
            required
          />

          <label htmlFor='bio'>Bio</label>
          <textarea
            id='bio'
            name='bio'
            value={formData.bio}
            onChange={handleChange}
            maxLength={500}
            rows={4}
          />

          <label htmlFor='birthday'>Birthday</label>
          <input
            id='birthday'
            type='date'
            name='birthday'
            value={formData.birthday}
            onChange={handleChange}
          />

          <label htmlFor='country'>Country</label>
          <select
            id='country'
            name='country'
            value={formData.country}
            onChange={handleChange}
          >
            <option value=''>Not set</option>
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>

          <div className='actions'>
            <button type='submit' disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button type='button' className='button-secondary' onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <section className='account-card'>
          <dl>
            <div>
              <dt>Username</dt>
              <dd>{account.username || 'Not set'}</dd>
            </div>
            <div>
              <dt>First Name</dt>
              <dd>{account.first_name || 'Not set'}</dd>
            </div>
            <div>
              <dt>Last Name</dt>
              <dd>{account.last_name || 'Not set'}</dd>
            </div>
            <div>
              <dt>Bio</dt>
              <dd>{account.bio || 'Not set'}</dd>
            </div>
            <div>
              <dt>Birthday</dt>
              <dd>{formatBirthday(account.birthday)}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{account.country ? getCountryName(account.country) : 'Not set'}</dd>
            </div>
          </dl>
          <button type='button' onClick={handleEdit}>Edit account</button>
        </section>
      )}
    </main>
  )
}
