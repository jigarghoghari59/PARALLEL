/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#050505",
        "near-black": "#0A0A0A",
        accent: "#C8E9A9",
        "accent-purple": "#A78BFA",
        "soft-purple": "#9678C9",
      },
      fontFamily: {
        sans: ["Inter", "Manrope", "system-ui", "sans-serif"],
        serif: [
          "Playfair Display",
          "Instrument Serif",
          "Georgia",
          "Noto Sans Devanagari",
          "Noto Sans Gujarati",
          "Noto Sans JP",
          "Noto Sans KR",
          "Noto Sans Arabic",
          "serif"
        ],
        futuristic: [
          "Space Grotesk",
          "Syne",
          "Plus Jakarta Sans",
          "Noto Sans Devanagari",
          "Noto Sans Gujarati",
          "Noto Sans JP",
          "Noto Sans KR",
          "Noto Sans Arabic",
          "sans-serif"
        ],
      },
    },
  },
  plugins: [],
};
