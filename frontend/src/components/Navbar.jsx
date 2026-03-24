/**
 * Navbar component for site navigation.
 * 
 * Displays the application logo and navigation links.
 * Shows login/logout buttons based on authentication state.
 */

import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="absolute top-0 left-0 w-full z-50 bg-black/40 backdrop-blur-xl border-b border-white/10 text-white transition-all duration-300">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-800 rounded-xl flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-primary-900/50">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              TicketHub
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-gray-300 hover:text-white font-medium transition-colors">
              Events
            </Link>
            
            {isAuthenticated && (
              <>
                {user?.role === 'organizer' && (
                  <>
                    <Link to="/manage-events" className="text-gray-300 hover:text-white font-medium transition-colors">
                      Manage Events
                    </Link>
                    <Link to="/create-event" className="text-gray-300 hover:text-white font-medium transition-colors">
                      Create Event
                    </Link>
                  </>
                )}
                <Link to="/my-bookings" className="text-gray-300 hover:text-white font-medium transition-colors">
                  My Bookings
                </Link>
              </>
            )}

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-5 border-l border-white/10 pl-8">
                <span className="text-gray-400 font-medium">
                  {user?.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-xl font-semibold backdrop-blur-sm transition-all duration-300 border border-white/10 hover:border-white/30"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4 border-l border-white/10 pl-8">
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white transition font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-primary-600 to-primary-800 hover:from-primary-500 hover:to-primary-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all duration-300 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_25px_rgba(220,38,38,0.5)] transform hover:-translate-y-0.5 border border-primary-500/50"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
