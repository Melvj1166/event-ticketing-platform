/**
 * Axios instance configuration.
 * 
 * Creates a configured axios instance with base URLs for the API services
 * and interceptors for handling authentication tokens.
 */

import axios from 'axios'

const EVENT_API_URL = import.meta.env.VITE_EVENT_API_URL || ''
const TICKET_API_URL = import.meta.env.VITE_TICKET_API_URL || ''

// Create axios instance for Event Service
export const eventApi = axios.create({
  baseURL: EVENT_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Create axios instance for Ticketing Service
export const ticketApi = axios.create({
  baseURL: TICKET_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
const addAuthToken = (config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}

eventApi.interceptors.request.use(addAuthToken, (error) => Promise.reject(error))
ticketApi.interceptors.request.use(addAuthToken, (error) => Promise.reject(error))

// Response interceptor to handle token expiration
const handleAuthError = (error) => {
  if (error.response && error.response.status === 401) {
    const errorMessage = error.response.data?.error || ''
    if (errorMessage.toLowerCase() === 'token has expired' || errorMessage.toLowerCase() === 'token expired') {
      console.warn('Authentication token expired. Logging out.')
      localStorage.removeItem('token')
      // Optional: Refresh the page to update app state, 
      // or the next AuthContext check will handle it.
      window.location.href = '/login?expired=true'
    }
  }
  return Promise.reject(error)
}

eventApi.interceptors.response.use((response) => response, handleAuthError)
ticketApi.interceptors.response.use((response) => response, handleAuthError)

export { EVENT_API_URL, TICKET_API_URL }
