import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api/events': 'http://localhost:5001',
      '/api/auth': 'http://localhost:5001',
      '/api/bookings': 'http://localhost:5002',
      '/static/uploads': 'http://localhost:5001',
    }
  }
})
