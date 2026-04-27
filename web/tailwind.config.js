/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#2a3439',
        'brand-purple-light': '#7c3aed',
        'brand-purple-dark': '#6d28d9',
        'filter-bg': '#f0f4f7',
        'filter-active-bg': '#f3e8ff',
        'empty-icon-bg': '#d9e4ea',
        'empty-icon-bolt': '#566166',
        'empty-text': '#717c82',
        // Nova cor para o subtítulo do modal
        'brand-subtitle': '#566166',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}