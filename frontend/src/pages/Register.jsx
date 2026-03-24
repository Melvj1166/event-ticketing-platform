/**
 * Register page for new user registration.
 * 
 * Provides a form for users to create a new account.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { eventService } from '../services/eventService'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'attendee'
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await eventService.register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role
      })
      
      // Auto-login after registration
      const loginResponse = await eventService.login({
        username: formData.username,
        password: formData.password
      })
      
      login(loginResponse.data.token, loginResponse.data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 p-8">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-primary-900/40 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary-500/20">
             <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Create Account</h1>
          <p className="text-gray-400">Join us to discover and book amazing events</p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl mb-6 flex items-start">
            <svg className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2 group">
             <label className="block text-sm font-semibold text-gray-300 tracking-wide">
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2 group">
             <label className="block text-sm font-semibold text-gray-300 tracking-wide">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2 group">
             <label className="block text-sm font-semibold text-gray-300 tracking-wide">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2 group">
             <label className="block text-sm font-semibold text-gray-300 tracking-wide">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                 className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium"
                required
              />
            </div>
          </div>

           <div className="space-y-2 group">
             <label className="block text-sm font-semibold text-gray-300 tracking-wide">
              Account Type
            </label>
            <div className="relative">
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl focus:border-transparent focus:bg-white/10 focus:ring-2 focus:ring-primary-500 transition-all duration-200 outline-none text-white font-medium appearance-none cursor-pointer"
              >
                <option value="attendee">Attendee</option>
                <option value="organizer">Organizer</option>
              </select>
               <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500 group-focus-within:text-primary-500 transition-colors">
                  <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
            <p className="text-xs text-gray-500 mt-2 font-medium">
              Select "Organizer" if you want to create and host events
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full relative group overflow-hidden bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-xl transition-all duration-300 transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] mt-6"
          >
             <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
            <span className="relative">
              {loading ? 'Creating account...' : 'Create Account'}
            </span>
          </button>
        </form>

        <p className="text-center mt-8 text-gray-400 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 transition-colors ml-1">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  )
}
