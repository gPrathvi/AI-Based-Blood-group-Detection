/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        display: ['Poppins', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        brand: {
          primary: '#4f46e5', // indigo-600
          secondary: '#06b6d4', // cyan-500
          accent: '#8b5cf6', // violet-500
          dark: '#0f172a', // slate-950
        },
      },
    },
  },
  plugins: [],
};
