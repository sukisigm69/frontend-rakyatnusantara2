/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        primary: "#1a56db",
        dark: "#0f172a",
        surface: "#1e293b",
        muted: "#334155",
      },
    },
  },
  plugins: [],
}
