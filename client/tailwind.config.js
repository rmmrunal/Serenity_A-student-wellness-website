/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        serenity: "#0F172A",
      },
      boxShadow: {
        glow: "0 0 30px rgba(99, 102, 241, 0.35)",
      },
    },
  },
  plugins: [],
};

