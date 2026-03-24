/**
 * Booking Service API client.
 * 
 * Provides methods for interacting with the Ticketing Service API
 * including creating bookings, listing user bookings, and cancellations.
 */

import { ticketApi } from './api'

export const bookingService = {
  /**
   * Get all bookings for the current user
   * @param {string} status - Optional status filter
   * @returns {Promise} List of bookings
   */
  getBookings(status = null) {
    const params = status ? { status } : {}
    return ticketApi.get('/api/bookings', { params })
  },

  /**
   * Get a single booking by ID
   * @param {number} id - Booking ID
   * @returns {Promise} Booking details
   */
  getBooking(id) {
    return ticketApi.get(`/api/bookings/${id}`)
  },

  /**
   * Create a new booking
   * @param {number} eventId - Event ID
   * @param {number} ticketCount - Number of tickets
   * @returns {Promise} Created booking
   */
  createBooking(eventId, ticketCount) {
    return ticketApi.post('/api/bookings', {
      event_id: eventId,
      ticket_count: ticketCount
    })
  },

  /**
   * Cancel a booking
   * @param {number} id - Booking ID
   * @returns {Promise} Cancelled booking
   */
  cancelBooking(id) {
    return ticketApi.post(`/api/bookings/${id}/cancel`)
  },

  /**
   * Get booking by confirmation code
   * @param {string} code - Confirmation code
   * @returns {Promise} Booking details
   */
  getBookingByConfirmation(code) {
    return ticketApi.get(`/api/bookings/confirmation/${code}`)
  }
}
