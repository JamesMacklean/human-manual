import apiClient from './client'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './tokens'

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

export async function register({ email, password, confirmPassword }) {
  const response = await apiClient.post('/auth/register/', {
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
