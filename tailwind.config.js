/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      screens: { "3xl": "1800px", "4xl": "2300px" },
      colors: {
        brand: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        gold: {
          400: "#F5C14A",
          500: "#E0A82A",
          600: "#C48A12",
        },
        ink: {
          950: "#0B1F1E",
          900: "#123332",
          800: "#1A4543",
          700: "#2A5C59",
        },
        saffron: {
          400: "#F5C14A",
          500: "#E0A82A",
          600: "#C48A12",
        },
        parchment: "#F4FBFA",
        rupee: {
          up: "#059669",
          down: "#DC2626",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        body: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "monospace"],
        slab: ['"Roboto Slab"', "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 61, 58, 0.08)",
        lift: "0 16px 40px rgba(15, 61, 58, 0.12)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.45s ease-out both",
      },
    },
  },
  plugins: [],
};
