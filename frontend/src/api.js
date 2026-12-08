import axios from 'axios'
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

let accessToken = null
let refreshRequest = null

export function setAccessToken(token) {
  accessToken = token || null
}

export function getAccessToken() {
  return accessToken
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const url = request?.url || ''
    const isSessionRequest =
      url.endsWith('/auth/admin/login') ||
      url.endsWith('/auth/member/login') ||
      url.endsWith('/auth/member/register') ||
      url.endsWith('/auth/session/refresh') ||
      url.endsWith('/auth/admin/refresh') ||
      url.endsWith('/auth/member/refresh')

    if (error.response?.status !== 401 || !request || request._retry || isSessionRequest) {
      return Promise.reject(error)
    }

    request._retry = true

    try {
      if (!refreshRequest) {
        refreshRequest = axios
          .post(
            `${API_URL}/auth/session/refresh`,
            {},
            { withCredentials: true },
          )
          .then(({ data }) => {
            setAccessToken(data.accessToken)
            return data.accessToken
          })
          .finally(() => {
            refreshRequest = null
          })
      }

      const token = await refreshRequest
      request.headers.Authorization = `Bearer ${token}`
      return api(request)
    } catch (refreshError) {
      setAccessToken(null)
      return Promise.reject(refreshError)
    }
  },
)
