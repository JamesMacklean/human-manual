/* INFO: This file is the API client for the React app.
It creates an axios instance that is used to make API requests.
This file is often called from the auth.js file in the api folder.
*/

import axios from 'axios'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from './tokens'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const AUTH_EXEMPT_PATHS = ['/auth/sign-in/', '/auth/sign-up/', '/auth/token/refresh/']

const apiClient = axios.create({
  baseURL: API_BASE_URL,
})

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
})

let refreshPromise = null

function requestPath(config) {
  return `${config?.baseURL || ''}${config?.url || ''}`
}

function isAuthExemptRequest(config) {
  const path = requestPath(config)
  return AUTH_EXEMPT_PATHS.some((exemptPath) => path.includes(exemptPath))
}

export async function refreshAccessToken() {
  const refresh = getRefreshToken()
  if (!refresh) {
    throw new Error('No refresh token')
  }

  const response = await refreshClient.post('/auth/token/refresh/', { refresh })
  const access = response.data.access
  const nextRefresh = response.data.refresh || refresh
  setTokens({ access, refresh: nextRefresh })
  return access
}

function refreshAccessTokenOnce() {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

apiClient.interceptors.request.use((config) => {
  if (isAuthExemptRequest(config)) {
    return config
  }

  const accessToken = getAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const statusCode = error.response?.status

    if (
      statusCode !== 401
      || !originalRequest
      || originalRequest._retry
      || isAuthExemptRequest(originalRequest)
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const accessToken = await refreshAccessTokenOnce()
      originalRequest.headers.Authorization = `Bearer ${accessToken}`
      if (requestPath(originalRequest).includes('/auth/sign-out/')) {
        const refresh = getRefreshToken()
        originalRequest.data = typeof originalRequest.data === 'string'
          ? JSON.stringify({ refresh })
          : { refresh }
      }
      return apiClient(originalRequest)
    } catch (refreshError) {
      clearTokens()
      return Promise.reject(refreshError)
    }
  },
)

export default apiClient
