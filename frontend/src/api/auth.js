/* INFO: This file is the authentication API for the React app.
It handles the authentication logic for the app.
This file is often called from the views.py file in the backend.
*/

import apiClient, { refreshAccessToken } from './client'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './tokens'

export { refreshAccessToken }

function authHeaders() {
  const accessToken = getAccessToken()
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
}

export async function login(email, password) {
  const response = await apiClient.post('/auth/login/', { email, password })
  setTokens({
    access: response.data.tokens.access,
    refresh: response.data.tokens.refresh,
  })
  return response.data
}

export async function register({ firstName, lastName, email, password, confirmPassword }) {
  const response = await apiClient.post('/auth/register/', {
    first_name: firstName,
    last_name: lastName,
    email,
    password,
    confirm_password: confirmPassword,
  })
  return response.data
}

export async function logout() {
  const refreshToken = getRefreshToken()
  try {
    if (refreshToken) {
      await apiClient.post(
        '/auth/logout/',
        { refresh: refreshToken },
        { headers: authHeaders() },
      )
    }
  } finally {
    clearTokens()
  }
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/user/', { headers: authHeaders() })
  return response.data
}

export async function updateCurrentUser(account) {
  const response = await apiClient.patch('/auth/user/', account, { headers: authHeaders() })
  return response.data
}
