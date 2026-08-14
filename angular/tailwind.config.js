/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
      colors: {
        indigo: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#4c007e', // Logo's Purple (Primary)
          700: '#370060', // Darker Purple
          800: '#2a0066', // Deep Purple from projectname
          900: '#18003a',
        },
        brand: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#4c007e',
          700: '#370060',
          800: '#2a0066',
          900: '#18003a',
        },
        emerald: {
          500: '#10b981',
          600: '#059669',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'card-hover': '0 20px 30px -10px rgba(79, 70, 229, 0.15)',
        'mobile-nav': '0 -4px 20px rgba(0, 0, 0, 0.08)'
      }
    },
  },
  plugins: [],
}
