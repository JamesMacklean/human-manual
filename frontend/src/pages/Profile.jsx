/* INFO: This file is the profile page for the React app.
It renders the private account view and handles account editing.
It is called from the App.jsx file.
*/

import { useState } from 'react'
import { updateCurrentUser } from '../api/auth'
import { useAuth } from '../auth/auth-context'
import { COUNTRIES, getCountryName } from '../data/countries'
import { getDisplayName } from '../utils/account'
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

function formatBirthday(value) {
  if (!value) {
    return 'Not set'
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString()
}

export default function Profile() {
  const { user, replaceUser } = useAuth()
  const [draft, setDraft] = useState(EMPTY_FORM)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const formData = isEditing ? draft : (user ? accountToForm(user) : EMPTY_FORM)

  const handleChange = (event) => {
    setDraft({
      ...draft,
      [event.target.name]: event.target.value,
    })
  }

  const handleEdit = () => {
    setDraft(accountToForm(user))
    setIsEditing(true)
    setSuccessMessage('')
    setErrorMessage('')
  }

  const handleCancel = () => {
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
      replaceUser(updated)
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

  if (!user) {
    return (
      <main className='page'>
        <h1>Profile</h1>
        <p className='error-message'>Unable to load account</p>
      </main>
    )
  }

  const displayName = getDisplayName(user)

  return (
    <main className='page'>
      <h1>Profile</h1>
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
              <dd>{user.username || 'Not set'}</dd>
            </div>
            <div>
              <dt>First Name</dt>
              <dd>{user.first_name || 'Not set'}</dd>
            </div>
            <div>
              <dt>Last Name</dt>
              <dd>{user.last_name || 'Not set'}</dd>
            </div>
            <div>
              <dt>Bio</dt>
              <dd>{user.bio || 'Not set'}</dd>
            </div>
            <div>
              <dt>Birthday</dt>
              <dd>{formatBirthday(user.birthday)}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{user.country ? getCountryName(user.country) : 'Not set'}</dd>
            </div>
          </dl>
          <button type='button' onClick={handleEdit}>Edit account</button>
        </section>
      )}
    </main>
  )
}
