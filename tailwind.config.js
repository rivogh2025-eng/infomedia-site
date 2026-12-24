/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#17324D",
        navydark: "#0E2238",
        teal: "#159C9C",
        tealdark: "#0F7A7A",
        teallight: "#8FE3E3",
        mist: "#F3F6F8",
        paper: "#FAF7F1",
        sand: "#EFE6D8",
        ink: "#14283C",
      },
      fontFamily: {
        sans: ["var(--font-lexend)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 23, 42, 0.07)",
        lift: "0 24px 50px -24px rgba(15, 23, 42, 0.28)",
        glow: "0 24px 60px -24px rgba(21, 156, 156, 0.45)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--float-rotate, 0deg))" },
          "50%": { transform: "translateY(-8px) rotate(var(--float-rotate, 0deg))" },
        },
        marquee: {
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        marquee: "marquee 32s linear infinite",
      },
    },
  },
  plugins: [],
};
