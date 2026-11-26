/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: "#cfbcbcff",
          secondary: "#9f9090ff",
          card: "#d6c4c4ff",
        },
        text: {
          primary: "#1d3e8bff",
          secondary: "#64748B",
        },
        border: "#E2E8F0",
        brand: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
        },
        status: {
          success: "#16A34A",
          warning: "#D97706",
          danger: "#DC2626",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}


