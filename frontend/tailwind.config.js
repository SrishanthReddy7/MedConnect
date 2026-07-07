/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#081028",
          secondary: "#0B1739",
          card: "#0D1F3C",
          border: "rgba(34,211,238,0.12)",
        },
      },
      boxShadow: {
        "glow-teal": "0 0 20px rgba(45,212,191,0.25), 0 0 60px rgba(45,212,191,0.10)",
        "glow-cyan": "0 0 20px rgba(34,211,238,0.25), 0 0 60px rgba(34,211,238,0.10)",
        "glow-sm": "0 0 12px rgba(34,211,238,0.15)",
        "card": "0 4px 24px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, #081028 0%, #0B1739 50%, #081028 100%)",
        "gradient-card": "linear-gradient(135deg, rgba(13,31,60,0.9) 0%, rgba(11,23,57,0.7) 100%)",
        "gradient-teal": "linear-gradient(135deg, #0F766E 0%, #0D9488 100%)",
        "gradient-cyan": "linear-gradient(135deg, #0891B2 0%, #22D3EE 100%)",
        "gradient-indigo": "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
        "gradient-emerald": "linear-gradient(135deg, #059669 0%, #10B981 100%)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
        "fade-in-up": "fadeInUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-in": "slideIn 0.5s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(34,211,238,0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(34,211,238,0.5)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
}