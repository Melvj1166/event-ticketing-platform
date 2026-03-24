/**
 * EventCard component for displaying event summary.
 * 
 * Displays event image, title, date, location, price, and available tickets.
 * Clicking the card navigates to the event detail page.
 */

import { Link } from 'react-router-dom'
import { EVENT_API_URL } from '../services/api'

export default function EventCard({ event, variant }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  const getCategoryColor = (category) => {
    const colors = {
      music: 'bg-purple-100 text-purple-800',
      tech: 'bg-blue-100 text-blue-800',
      sports: 'bg-green-100 text-green-800',
      entertainment: 'bg-yellow-100 text-yellow-800',
      art: 'bg-pink-100 text-pink-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  const isPortrait = variant === 'portrait'

  return (
    <Link 
      to={`/event/${event.id}`}
      className={`group block bg-white/5 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_15px_40px_-10px_rgba(220,38,38,0.3)] hover:border-primary-500/50 flex flex-col ${isPortrait ? 'h-128 min-w-[300px]' : 'h-full'}`}
    >
      <div className={`relative w-full ${isPortrait ? 'h-[65%]' : 'h-48'} overflow-hidden bg-white/5`}>
        {event.image_url ? (
          <img 
            src={event.image_url.startsWith('http') ? event.image_url : `${EVENT_API_URL}${event.image_url}`}
            alt={event.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-16 h-16 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Gradients to blend image into card */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-primary-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Category Badge */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-white/10 shadow-lg">
          {event.category || 'General'}
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5">
          <span className="bg-primary-600 text-white font-bold px-3 py-1.5 rounded-lg shadow-lg">
            ${Number(event.price).toFixed(2)}
          </span>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow relative z-10">
        <h3 className={`font-bold text-white mb-2 group-hover:text-primary-400 transition-colors ${isPortrait ? 'text-2xl line-clamp-2' : 'text-xl truncate'}`}>
          {event.title}
        </h3>
        
        <div className="space-y-2 mt-auto mb-4">
          <div className="flex items-center text-gray-400 text-sm font-medium">
            <svg className="w-4 h-4 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {formatDate(event.event_date)}
          </div>
          
          <div className="flex items-center text-gray-400 text-sm font-medium">
            <svg className="w-4 h-4 mr-2 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <div className="border-t border-white/5 pt-4 mt-auto flex justify-between items-center">
           <span className={`text-sm font-semibold px-3 py-1 rounded-full ${event.available_tickets > 0 ? 'bg-green-900/30 text-green-400 border border-green-500/30' : 'bg-red-900/30 text-red-400 border border-red-500/30'}`}>
             {event.available_tickets > 0 ? `${event.available_tickets} spots left` : 'Sold Out'}
           </span>
           
           <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary-600 group-hover:border-primary-500 transition-colors">
             <svg className="w-4 h-4 text-white transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
             </svg>
           </div>
        </div>
      </div>
    </Link>
  )
}
