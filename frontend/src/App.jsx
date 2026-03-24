/**
 * Main application component.
 * 
 * Sets up routing and provides authentication context to all child components.
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import EventDetail from './pages/EventDetail'
import BookingConfirm from './pages/BookingConfirm'
import MyBookings from './pages/MyBookings'
import Login from './pages/Login'
import Register from './pages/Register'
import CreateEvent from './pages/CreateEvent'
import ManageEvents from './pages/ManageEvents'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-black text-white">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/event/:id" element={<EventDetail />} />
              <Route path="/booking/:id" element={<BookingConfirm />} />
              <Route path="/my-bookings" element={<MyBookings />} />
              <Route path="/create-event" element={<CreateEvent />} />
              <Route path="/manage-events" element={<ManageEvents />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
