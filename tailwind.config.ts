import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class", // CRITICAL: This allows next-themes to toggle your Cyberpunk dark mode!
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      animation: {
        gradient: 'gradient 3s linear infinite',
        shimmer: 'shimmer 2s infinite', // Used in the AI telemetry overlays
      },
      keyframes: {
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        }
      },
    },
  },
  plugins: [
    // Custom plugin to support the Holographic 3D tilt effects we built!
    plugin(function ({ addUtilities }) {
      addUtilities({
        '.preserve-3d': {
          'transform-style': 'preserve-3d',
        },
        '.perspective-1000': {
          perspective: '1000px',
        },
        '.translate-z-10': {
          transform: 'translateZ(30px)', // Pushes text off the card for a 3D pop
        },
      });
    }),
  ],
};

export default config;