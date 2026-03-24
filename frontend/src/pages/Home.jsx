/**
 * Home page displaying list of available events.
 * 
 * Fetches and displays all upcoming events with available tickets.
 * Includes category filtering.
 */

import { useState, useEffect } from 'react'
import { eventService } from '../services/eventService'
import EventCard from '../components/EventCard'

export default function Home() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [category, setCategory] = useState('')

  useEffect(() => {
    fetchEvents()
  }, [category])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const params = category ? { category } : {}
      const response = await eventService.getEvents(params)
      setEvents(response.data.events)
      setError(null)
    } catch (err) {
      setError('Failed to load events. Please try again.')
      console.error('Error fetching events:', err)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['music', 'tech', 'sports', 'entertainment', 'art']

  return (
    <div className="-mt-8"> {/* Negative margin to push up under transparent navbar */}
      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 z-0 bg-black">
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/50 to-black z-10"></div>
          {/* Animated red glow spheres */}
          <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-800/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-primary-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
          <img 
            src="https://images.unsplash.com/photo-1540039155732-68ee14318366?auto=format&fit=crop&q=80" 
            alt="Concert background" 
            className="w-full h-full object-cover opacity-30"
          />
        </div>

        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto transform transition-all duration-1000 translate-y-0 opacity-100">
          <span className="inline-block py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-primary-200 text-sm font-semibold tracking-wider uppercase mb-6 shadow-lg">
            Experience the extraordinary
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight drop-shadow-2xl">
            Discover Events That <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">Spark Your Passion</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            From underground concerts to global tech summits, secure your spot at the most exclusive events curated just for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => document.getElementById('events-section').scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_40px_rgba(220,38,38,0.6)] hover:-translate-y-1"
            >
              Explore Events
            </button>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 animate-bounce">
          <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>

      <div id="events-section" className="max-w-7xl mx-auto px-4 py-20">
        
        {/* Carousel Section for Featured Events */}
        {!loading && !error && events.length > 0 && (
          <div className="mb-24">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Featured Highlights</h2>
                <p className="text-gray-400">Trending events you don't want to miss</p>
              </div>
              <div className="hidden md:flex gap-2">
                <button 
                  onClick={() => document.getElementById('featured-carousel').scrollBy({ left: -400, behavior: 'smooth' })}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button 
                  onClick={() => document.getElementById('featured-carousel').scrollBy({ left: 400, behavior: 'smooth' })}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
            
            <div 
              id="featured-carousel"
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-10 pt-4 px-4 -mx-4"
              style={{ perspective: '1000px' }}
            >
              {events.slice(0, 5).map((event) => (
                <div key={event.id} className="min-w-[300px] md:min-w-[350px] snap-center transform transition-transform duration-500 hover:rotate-y-12 shrink-0">
                  <EventCard event={event} variant="portrait" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Events Header & Category Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">All Events</h2>
            <p className="text-gray-400">Browse our complete catalog</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('')}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 backdrop-blur-sm ${
                category === '' 
                  ? 'bg-primary-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)] border border-primary-500' 
                  : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all duration-300 backdrop-blur-sm ${
                  category === cat 
                    ? 'bg-primary-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)] border border-primary-500' 
                    : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* State Management bounds remain identical, just styled for dark mode */}
        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-200 px-6 py-4 rounded-xl backdrop-blur-md">
            {error}
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
            <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-4">
              <svg className="h-10 w-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} 
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No events found</h3>
            <p className="text-gray-400 max-w-sm mx-auto">Check back later for new events or try selecting a different category.</p>
          </div>
        )}

        {/* Regular Events Grid */}
        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} variant="default" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
