/**
 * MyBookings page displaying user's booking history.
 * 
 * Shows all bookings made by the current user with ability to cancel.
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookingService } from '../services/bookingService'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getBookings()
      setBookings(response.data.bookings)
    } catch (err) {
      setError('Failed to load bookings.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return

    try {
      setCancelling(bookingId)
      await bookingService.cancelBooking(bookingId)
      fetchBookings()
    } catch (err) {
      alert('Failed to cancel booking. Please try again.')
    } finally {
      setCancelling(null)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
      <div className="min-h-screen pt-32 pb-16 px-4 max-w-7xl mx-auto">
        <h1 className="text-4xl font-black text-white mb-10 tracking-tight">My Tickets</h1>

        {error && (
          <div className="bg-red-900/30 border border-red-500/30 text-red-200 px-6 py-4 rounded-xl backdrop-blur-md mb-8">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
            <div className="w-20 h-20 mx-auto bg-white/10 rounded-full flex items-center justify-center mb-6">
              <svg className="h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No tickets found</h3>
            <p className="text-gray-400 mb-8 max-w-sm mx-auto">Start by browsing our upcoming events and secure your spot.</p>
            <Link
              to="/"
              className="inline-block px-8 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-500 shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all duration-300"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bookings.filter(b => b.status !== 'cancelled').map((booking) => (
              <div key={booking.id} className={`relative group perspective-1000 ${cancelling === booking.id ? 'opacity-50 pointer-events-none' : ''}`}>
                <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl overflow-hidden border border-white/20 shadow-2xl transition-all duration-500 hover:shadow-[0_20px_40px_-15px_rgba(220,38,38,0.3)] hover:border-primary-500/50 flex flex-col h-full">
                  
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md border ${
                      booking.status === 'confirmed' 
                        ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                        : 'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}>
                      {booking.status}
                    </span>
                  </div>

                  {/* Ticket Header */}
                  <div className="pt-8 pb-5 px-6 text-center bg-gradient-to-b from-white/10 to-transparent relative">
                    <h3 className="text-xl font-black text-white tracking-tight leading-tight line-clamp-2 min-h-[50px]">
                      {booking.event ? booking.event.title : `General Admission`}
                    </h3>
                  </div>

                  {/* Ticket Body Cutouts (Left & Right) */}
                  <div className="relative flex items-center justify-between px-0 my-1">
                    <div className="w-5 h-10 bg-black rounded-r-full absolute left-0 border-r border-y border-white/20 -translate-x-px"></div>
                    <div className="w-full border-t-2 border-dashed border-white/20 mx-8"></div>
                    <div className="w-5 h-10 bg-black rounded-l-full absolute right-0 border-l border-y border-white/20 translate-x-px"></div>
                  </div>

                  {/* Ticket Details Grid */}
                  <div className="px-6 py-5 space-y-4 flex-grow">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Date</p>
                        <p className="text-sm font-bold text-white">
                          {booking.event ? new Date(booking.event.event_date).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          }).toUpperCase() : 'TBD'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Time</p>
                        <p className="text-sm font-bold text-white">
                          {booking.event ? new Date(booking.event.event_date).toLocaleTimeString('en-US', {
                            hour: 'numeric', minute: '2-digit'
                          }) : 'TBD'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Venue</p>
                        <p className="text-sm font-bold text-white truncate max-w-[130px]">
                          {booking.event ? booking.event.location : 'TBD'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Total</p>
                        <p className="text-sm font-bold text-primary-400">${Number(booking.total_price).toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="text-center pt-2">
                       <p className="text-[9px] text-gray-400 uppercase tracking-widest mb-1">Quantity</p>
                       <p className="text-xs font-bold text-white">{booking.ticket_count} General Admission</p>
                    </div>
                  </div>

                  {/* Cancel Action */}
                  {booking.status === 'confirmed' && (
                    <div className="px-6 flex justify-center pb-2">
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancelling === booking.id}
                        className="text-[10px] font-bold text-gray-400 hover:text-red-400 transition-colors py-2 uppercase tracking-widest"
                      >
                        {cancelling === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    </div>
                  )}

                  {/* Barcode Section */}
                  <div className="px-6 pb-6 pt-3 bg-gradient-to-t from-white/5 to-transparent flex flex-col items-center mt-auto border-t border-white/5">
                    <div className="w-full h-10 flex gap-[2px] justify-center opacity-60 mb-2">
                      {[...Array(30)].map((_, i) => (
                        <div 
                          key={i} 
                          className="bg-white" 
                          style={{ width: `${Math.random() * 3 + 1}px` }}
                        ></div>
                      ))}
                    </div>
                    <p className="text-[9px] text-gray-500 tracking-[0.2em] font-mono">
                      {booking.confirmation_code}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
  )
}
