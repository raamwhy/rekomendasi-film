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
        brand: ['"Oswald"', 'sans-serif'],
      },
      colors: {
        cinema: {
          bg: '#000000',
          surface: '#09090b',
          card: '#111113',
          elevated: '#18181b',
          electric: '#2563eb',
          blue: '#3b82f6',
          glow: '#60a5fa',
        },
      },
      boxShadow: {
        'electric': '0 0 24px -4px rgba(37, 99, 235, 0.45)',
        'electric-sm': '0 0 14px -3px rgba(59, 130, 246, 0.35)',
      },
    },
  },
  plugins: [],
}
