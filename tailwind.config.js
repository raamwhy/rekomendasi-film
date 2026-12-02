/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        brand: ['"Bebas Neue"', 'Impact', 'sans-serif'],
      },
      colors: {
        cinema: {
          bg: '#060913',
          surface: '#0a0f1d',
          card: '#111827',
          elevated: '#131c31',
          electric: '#2563eb',
          blue: '#3b82f6',
          glow: '#38bdf8',
        },
      },
      boxShadow: {
        'electric': '0 0 24px -4px rgba(37, 99, 235, 0.45)',
        'electric-sm': '0 0 14px -3px rgba(56, 189, 248, 0.35)',
      },
    },
  },
  plugins: [],
}
