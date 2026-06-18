/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#070b14",
          900: "#0b0f1c",
          850: "#0e1424",
          800: "#121a2e",
          700: "#1a2438",
          600: "#26314a",
        },
        charcoal: {
          900: "#0d0f12",
          800: "#15181d",
          700: "#1e2228",
        },
        electric: {
          400: "#5ee3ff",
          500: "#3fb6ff",
          600: "#2e8fff",
        },
        violet: {
          400: "#b07bff",
          500: "#9b5cff",
          600: "#7c3aed",
        },
        success: "#34d399",
        warning: "#fbbf24",
        danger: "#f87171",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 30px rgba(63, 182, 255, 0.25), 0 0 60px rgba(155, 92, 255, 0.15)",
        "glow-sm": "0 0 15px rgba(63, 182, 255, 0.2)",
        card: "0 4px 30px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(circle, var(--tw-gradient-stops))",
        "aurora":
          "radial-gradient(circle at 20% 20%, rgba(155,92,255,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(63,182,255,0.18), transparent 40%), radial-gradient(circle at 50% 100%, rgba(155,92,255,0.12), transparent 50%)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(248,113,113,0.6)" },
          "70%": { boxShadow: "0 0 0 10px rgba(248,113,113,0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.6s ease-out forwards",
        gradientShift: "gradientShift 6s ease infinite",
        pulseGlow: "pulseGlow 1.8s infinite",
        shimmer: "shimmer 1.6s infinite linear",
        float: "float 4s ease-in-out infinite",
        spinSlow: "spinSlow 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};