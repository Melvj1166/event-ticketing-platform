/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff1f1',
          100: '#ffdfdf',
          200: '#ffc5c5',
          300: '#ff9d9d',
          400: '#ff6464',
          500: '#ff2d2d',
          600: '#ed1515',
          700: '#c80909',
          800: '#a50b0b',
          900: '#8b0f0f',
          950: '#4c0202', // Matches dark red in picture
        },
        dark: {
          100: '#1c1c1c',
          200: '#151515',
          300: '#101010',
          400: '#0a0a0a',
          500: '#000000', // Matches deep black
        }
      },
      height: {
        '128': '32rem',
        '144': '36rem',
      }
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.hide-scrollbar': {
          /* IE and Edge */
          '-ms-overflow-style': 'none',
          /* Firefox */
          'scrollbar-width': 'none',
          /* Safari and Chrome */
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        }
      })
    }
  ],
}
