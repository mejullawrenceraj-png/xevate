/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        xebia: {
          purple: '#7C2D8B',
          black: '#000000',
        },
      },
    },
  },
  plugins: [],
}
