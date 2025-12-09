/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f1f7ff',
          500: '#2563eb',
          600: '#1d4ed8'
        }
      }
    },
  },
  plugins: [],
}
