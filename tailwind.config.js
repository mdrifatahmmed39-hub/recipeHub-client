export default {
  content: ["./app/**/*.{jsx,js}", "./components/**/*.{jsx,js}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: { light: "#f97316", dark: "#ea580c", bg: "#fff7ed" },
        dark: { bg: "#0f172a", card: "#1e293b", text: "#f8fafc" },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
