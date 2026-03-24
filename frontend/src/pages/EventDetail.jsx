/**
 * EventDetail page displaying full event information and booking form.
 * 
 * Shows event details and allows users to book tickets.
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { eventService } from '../services/eventService'
import { bookingService } from '../services/bookingService'
import { useAuth } from '../context/AuthContext'
import { EVENT_API_URL } from '../services/api'
import EditEventModal from '../components/EditEventModal'

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [booking, setBooking] = useState({ ticketCount: 1 })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState(null)

  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchEvent()
  }, [id])

  const fetchEvent = async () => {
    try {
      setLoading(true)
      const response = await eventService.getEvent(id)
      setEvent(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load event details.')
      console.error('Error fetching event:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async (e) => {
    e.preventDefault()
    
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    try {
      setBookingLoading(true)
      setBookingError(null)
      
      const response = await bookingService.createBooking(
        parseInt(id),
        booking.ticketCount
      )
      
      navigate(`/booking/${response.data.id}`)
    } catch (err) {
      setBookingError(err.response?.data?.error || 'Failed to create booking. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      setActionLoading(true)
      setActionError(null)
      await eventService.deleteEvent(id)
      navigate('/')
    } catch (err) {
      setActionError(err.response?.data?.error || 'Failed to delete event')
      setActionLoading(false)
    }
  }

  const handleEditSave = async (updatedData) => {
    try {
      setActionError(null)
      const response = await eventService.updateEvent(id, updatedData)
      setEvent(response.data)
      setIsEditModalOpen(false)
    } catch (err) {
      throw err // Let the modal catch it to show the error state inside
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error || 'Event not found'}
      </div>
    )
  }

  const totalPrice = event.price * booking.ticketCount

  const userId = user?.id || user?.user_id
  const isOrganizer = isAuthenticated && userId && event.organizer_id === userId

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Event Image */}
      <div className="h-64 md:h-[400px] bg-white/5 rounded-3xl overflow-hidden mb-8 border border-white/10 shadow-2xl relative">
        {event.image_url ? (
          <img src={event.image_url.startsWith('http') ? event.image_url : `${EVENT_API_URL}${event.image_url}`} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/5">
            <svg className="w-20 h-20 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-500 via-dark-500/20 to-transparent"></div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Event Details */}
        <div className="md:col-span-2">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
            <span className="inline-block bg-primary-600/20 text-primary-400 border border-primary-500/30 px-4 py-1.5 rounded-full text-sm font-bold tracking-wider uppercase shadow-[0_0_10px_rgba(220,38,38,0.2)]">
              {event.category?.charAt(0).toUpperCase() + event.category?.slice(1)}
            </span>
            
            {isOrganizer && (
              <div className="flex gap-3">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="text-sm font-medium text-gray-300 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl transition-all flex items-center gap-2 hover:text-white"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  Edit Event
                </button>
                <button
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="text-sm font-medium text-red-400 bg-red-900/20 hover:bg-red-900/40 border border-red-500/30 px-4 py-2 rounded-xl transition-all flex items-center gap-2 hover:text-red-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  Delete
                </button>
              </div>
            )}
          </div>
          
          <h1 className="text-4xl font-black text-white mb-6 leading-tight">{event.title}</h1>
          
          <div className="space-y-4 text-gray-300 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center text-lg">
              <div className="w-12 h-12 rounded-full bg-primary-900/40 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-medium text-white">{formatDate(event.event_date)}</span>
            </div>
            
            <div className="flex items-center text-lg">
              <div className="w-12 h-12 rounded-full bg-primary-900/40 flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="font-medium text-white">{event.location}</span>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
              <span className="w-8 h-1 bg-primary-600 rounded-full mr-3"></span>
              About this event
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg whitespace-pre-wrap">{event.description}</p>
          </div>
        </div>

        {/* Booking Form */}
        <div className="md:col-span-1">
          <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl p-8 sticky top-28">
            <div className="text-center mb-8 pb-6 border-b border-white/5">
              <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">${Number(event.price).toFixed(2)}</span>
              <span className="text-gray-400 block mt-2 font-medium">per ticket</span>
            </div>

            {event.available_tickets > 0 ? (
              <form onSubmit={handleBooking}>
                <div className="mb-6">
                  <label className="block text-sm font-bold text-gray-300 mb-3 tracking-wide uppercase">
                    Number of tickets
                  </label>
                  <select
                    value={booking.ticketCount}
                    onChange={(e) => setBooking({ ...booking, ticketCount: parseInt(e.target.value) })}
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none cursor-pointer text-lg font-bold"
                    required
                  >
                    {[...Array(Math.min(10, event.available_tickets))].map((_, i) => (
                      <option key={i + 1} value={i + 1} className="bg-white/5">
                        {i + 1} ticket{i > 0 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/5">
                  <div className="flex justify-between items-center text-gray-300 mb-2">
                    <span>Tickets ({booking.ticketCount})</span>
                    <span>${(event.price * booking.ticketCount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-white font-bold text-xl pt-2 border-t border-white/10 mt-2">
                    <span>Total</span>
                    <span className="text-primary-400">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                {bookingError && (
                  <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm mb-6 flex items-start">
                    <svg className="w-5 h-5 mr-2 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span>{bookingError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full bg-primary-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-500 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transform hover:-translate-y-1"
                >
                  {bookingLoading ? 'Processing...' : 'Secure Your Tickets'}
                </button>

                <p className="text-sm font-medium text-center mt-6 flex items-center justify-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-gray-300">{event.available_tickets} tickets quickly selling out!</span>
                </p>
              </form>
            ) : (
              <div className="text-center py-6 bg-red-900/10 rounded-2xl border border-red-500/20">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <span className="text-2xl font-black text-red-500 block">Sold Out</span>
                <p className="text-red-300/70 text-sm mt-2">All tickets for this event are gone.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {actionError && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-bounce">
          {actionError}
        </div>
      )}

      {/* Modals */}
      <EditEventModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        event={event}
        onSave={handleEditSave}
      />

      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-white/5 backdrop-blur-md" onClick={() => setIsDeleteDialogOpen(false)}></div>
          <div className="relative bg-white/5 backdrop-blur-xl border border-red-500/20 rounded-3xl shadow-2xl overflow-hidden max-w-md w-full p-8 text-center mt-[-10vh]">
             <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-900/40 border border-red-500/30 mb-6 shadow-[0_0_15px_rgba(220,38,38,0.3)]">
              <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Delete Event?</h3>
            <p className="text-gray-400 mb-8 font-medium">Are you sure you want to permanently delete <span className="text-white font-bold">"{event.title}"</span>? This action cannot be undone.</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setIsDeleteDialogOpen(false)}
                className="px-6 py-3.5 rounded-xl font-bold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex-1"
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={actionLoading}
                className="px-6 py-3.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-70 flex-1 shadow-[0_0_15px_rgba(220,38,38,0.4)]"
              >
                {actionLoading ? 'Deleting...' : 'Yes, delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
