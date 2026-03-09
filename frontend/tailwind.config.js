/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0a1628",
          50:  "#e8ecf3",
          100: "#c5cfdf",
          200: "#9aafc9",
          300: "#6e8fb3",
          400: "#4d75a3",
          500: "#2c5c93",
          600: "#1e3a5f",
          700: "#162d4a",
          800: "#0e2036",
          900: "#0a1628",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
        mono: ["JetBrains Mono", "ui-monospace"],
      },
    },
  },
  plugins: [],
};
