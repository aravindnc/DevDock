/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        mono: ['"JetBrains Mono"', '"Fira Code"', "Consolas", "monospace"],
      },
      colors: {
        surface: {
          DEFAULT: "#1a1b1e",
          raised: "#25262b",
          overlay: "#2c2e33",
          border: "#373a40",
        },
        accent: {
          DEFAULT: "#228be6",
          hover: "#1c7ed6",
        },
        status: {
          running: "#40c057",
          stopped: "#868e96",
          starting: "#fab005",
          crashed: "#fa5252",
        },
      },
    },
  },
  plugins: [],
};
