/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        civic: {
          navy: '#0F172A',
          blue: '#1E3A8A',
          saffron: '#EA580C',
          emerald: '#059669',
        },
      },
    },
  },
  plugins: [],
};
