/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary:   { DEFAULT: "#D02B2B", dark: "#A01E1E", light: "#F05555" },
        secondary: { DEFAULT: "#1A3C6B", dark: "#0F2444", light: "#2A5A9E" },
        accent:    { DEFAULT: "#F59E0B" }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      }
    }
  },
  plugins: []
}
