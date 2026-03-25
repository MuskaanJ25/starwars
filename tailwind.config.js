/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        holo: {
          50: '#edf6ff',
          100: '#d7eafe',
          500: '#4da1ff',
          600: '#2b7ce6',
          700: '#1f5daa',
        },
        saber: {
          400: '#6be88f',
          500: '#3bce66',
          600: '#29ac50',
        },
        void: {
          900: '#060814',
        },
        crawl: {
          400: '#ffd84b',
          500: '#f9c91f',
        },
      },
    },
  },
  plugins: [],
}
