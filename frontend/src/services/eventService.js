/**
 * Event Service API client.
 * 
 * Provides methods for interacting with the Event Service API
 * including listing events, getting event details, and authentication.
 */

import { eventApi } from './api'

export const eventService = {
  /**
   * Get all available events
   * @param {Object} params - Query params (e.g., { category: 'music', organizer_id: 1 })
   * @returns {Promise} List of events
   */
  getEvents(params = {}) {
    return eventApi.get('/api/events', { params })
  },

  /**
   * Get a single event by ID
   * @param {number} id - Event ID
   * @returns {Promise} Event details
   */
  getEvent(id) {
    return eventApi.get(`/api/events/${id}`)
  },

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise} Created user
   */
  register(userData) {
    return eventApi.post('/api/auth/register', userData)
  },

  /**
   * Login user
   * @param {Object} credentials - Username and password
   * @returns {Promise} Token and user data
   */
  login(credentials) {
    return eventApi.post('/api/auth/login', credentials)
  },

  /**
   * Get current user info
   * @returns {Promise} Current user data
   */
  getCurrentUser() {
    return eventApi.get('/api/auth/me')
  },


  createEvent(eventData) {
    // Let the browser set the boundary by overriding the default application/json header
    return eventApi.post('/api/events', eventData, {
      headers: {
        'Content-Type': undefined
      }
    })
  },

  /**
   * Update an event (organizer only)
   * @param {number} id - Event ID
   * @param {Object} eventData - Updated event data
   * @returns {Promise} Updated event
   */
  updateEvent(id, eventData) {
    return eventApi.put(`/api/events/${id}`, eventData)
  },

  /**
   * Delete an event (organizer only)
   * @param {number} id - Event ID
   * @returns {Promise} Success message
   */
  deleteEvent(id) {
    return eventApi.delete(`/api/events/${id}`)
  }
}
