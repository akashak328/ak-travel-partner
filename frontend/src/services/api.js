import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000, // 30 seconds — gives Render free tier time to wake up
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    // Show friendly message if backend is waking up (Render free tier)
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      error.userMessage = 'Server is waking up, please wait 30 seconds and try again.'
    }
    if (!error.response && error.message?.includes('Network Error')) {
      error.userMessage = 'Cannot connect to server. If this is the first request, wait 60 seconds for the server to wake up.'
    }
    return Promise.reject(error)
  }
)

export default API
