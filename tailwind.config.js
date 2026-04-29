/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#071018",
          900: "#0b1824",
          800: "#122235"
        },
        mint: {
          500: "#3fd9b3",
          400: "#66e8c6"
        },
        amber: {
          500: "#f7b64b",
          400: "#ffd17f"
        },
        coral: {
          500: "#ff7a66",
          400: "#ff9a88"
        }
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["DM Sans", "system-ui", "sans-serif"]
      },
      backgroundImage: {
        app:
          "radial-gradient(circle at top left, rgba(63, 217, 179, 0.16), transparent 35%), radial-gradient(circle at top right, rgba(247, 182, 75, 0.18), transparent 30%), linear-gradient(180deg, #0b1824 0%, #071018 100%)"
      }
    }
  },
  plugins: []
};

