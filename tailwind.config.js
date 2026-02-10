/** @type {import('tailwindcss').Config} */
export default {
  plugins: [
    require('@tailwindcss/typography'),
  ],
  content: [
    "./index.html",
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
}
