/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e8f5e9',
          100: '#c8e6c9',
          200: '#a5d6a7',
          300: '#81c784',
          400: '#66bb6a',
          500: '#4caf50', // HinchMart Green
          600: '#2e7d32', // Primary HinchMart Deep Green
          700: '#1b5e20',
          800: '#145214',
          900: '#0d3b0d',
          DEFAULT: '#2e7d32',
        },
        industrial: {
          50: '#f0f4f8',
          100: '#dce6f0',
          200: '#b8cce0',
          300: '#8aaec8',
          400: '#5a8aaa',
          500: '#3a6a8a',
          600: '#2a4f6e',
          700: '#1e3a54',
          800: '#152a40',
          900: '#0d1f30',
          950: '#0a1520',
          nav: '#1a2b4a', // HinchMart Navy
        },
        success: '#16a34a',
        warning: '#d97706',
        danger: '#dc2626',
      },
      fontFamily: {
        sans: ['Montserrat', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Montserrat', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04)',
        'elevated': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [],
}
