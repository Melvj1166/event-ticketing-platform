/**
 * BookingConfirm page displaying booking confirmation details.
 * 
 * Shows the booking confirmation after a successful booking.
 */

import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { bookingService } from '../services/bookingService'

export default function BookingConfirm() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchBooking()
  }, [id])

  const fetchBooking = async () => {
    try {
      const response = await bookingService.getBooking(id)
      setBooking(response.data)
    } catch (err) {
      setError('Failed to load booking details.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error || 'Booking not found'}
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-32 pb-16 px-4 bg-black flex flex-col items-center">
      {/* Success Messages */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
          <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white mb-3 tracking-tight">You're Going!</h1>
        <p className="text-gray-400 text-lg">Your tickets have been secured successfully.</p>
      </div>

      {/* Realistic Ticket Container */}
      <div className="w-full max-w-md relative group perspective-1000">
        <div className="relative bg-white/10 backdrop-blur-3xl rounded-3xl overflow-hidden border border-white/20 shadow-2xl transition-transform duration-500 transform group-hover:rotate-y-2 group-hover:rotate-x-2">
          
          {/* Ticket Header (Event Name) */}
          <div className="pt-10 pb-8 px-8 text-center bg-gradient-to-b from-white/10 to-transparent">
            <h2 className="text-3xl font-black text-white tracking-tight mb-2">
              {booking.event ? booking.event.title : 'Event Admission'}
            </h2>
            <p className="text-gray-300 font-medium">Live Confirmation</p>
          </div>

          {/* Ticket Body Cutouts (Left & Right) */}
          <div className="relative flex items-center justify-between px-0 my-2">
            <div className="w-6 h-12 bg-black rounded-r-full absolute left-0 border-r border-y border-white/20 -translate-x-px"></div>
            <div className="w-full border-t-2 border-dashed border-white/20 mx-8"></div>
            <div className="w-6 h-12 bg-black rounded-l-full absolute right-0 border-l border-y border-white/20 translate-x-px"></div>
          </div>

          {/* Ticket Details Grid */}
          <div className="px-10 py-8 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Date</p>
                <p className="text-xl font-bold text-white">
                  {booking.event ? new Date(booking.event.event_date).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                  }).toUpperCase() : 'TBD'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Time</p>
                <p className="text-xl font-bold text-white">
                  {booking.event ? new Date(booking.event.event_date).toLocaleTimeString('en-US', {
                    hour: 'numeric', minute: '2-digit'
                  }) : 'TBD'}
                </p>
              </div>
            </div>
            
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Venue</p>
                <p className="text-lg font-bold text-white">
                  {booking.event ? booking.event.location : 'TBD'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Seat</p>
                <p className="text-lg font-bold text-white">Gen Adm</p>
              </div>
            </div>

            <div className="flex justify-between items-start pt-4 border-t border-white/10">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Tickets</p>
                <p className="text-lg font-bold text-white">{booking.ticket_count}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Total</p>
                <p className="text-lg font-bold text-white">${Number(booking.total_price).toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Barcode Section */}
          <div className="px-8 pb-10 pt-4 bg-gradient-to-t from-white/5 to-transparent flex flex-col items-center">
            {/* Simulated Barcode */}
            <div className="w-full h-16 flex gap-[2px] justify-center opacity-80 mb-3">
              {[...Array(40)].map((_, i) => (
                <div 
                  key={i} 
                  className="bg-white" 
                  style={{ width: `${Math.random() * 4 + 1}px` }}
                ></div>
              ))}
            </div>
            <p className="text-xs text-gray-400 tracking-[0.3em] font-mono">
              {booking.confirmation_code}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4 w-full max-w-md">
        <Link
          to="/my-bookings"
          className="flex-1 text-center px-6 py-4 bg-white/10 border border-white/20 text-white rounded-xl font-bold hover:bg-white/20 transition-all duration-300"
        >
          View All Bookings
        </Link>
        <Link
          to="/"
          className="flex-1 text-center px-6 py-4 bg-primary-600 border border-primary-500 text-white rounded-xl font-bold hover:bg-primary-500 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all duration-300 transform hover:-translate-y-1"
        >
          Browse Events
        </Link>
      </div>
    </div>
  )
}
