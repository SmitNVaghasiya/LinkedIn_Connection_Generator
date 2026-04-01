/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // From your existing design - Material Design 3 inspired
        primary: "#005eb5",
        "primary-dim": "#00529f",
        "primary-fixed": "#d6e3ff",
        "primary-fixed-dim": "#bfd5ff",
        "on-primary": "#f6f7ff",
        "on-primary-fixed": "#003f7d",
        "on-primary-fixed-variant": "#005bb0",
        "primary-container": "#d6e3ff",
        "on-primary-container": "#00519e",
        
        secondary: "#466370",
        "secondary-dim": "#3a5764",
        "secondary-fixed": "#c9e7f7",
        "secondary-fixed-dim": "#bbd9e9",
        "on-secondary": "#f3faff",
        "on-secondary-fixed": "#264350",
        "on-secondary-fixed-variant": "#435f6d",
        "secondary-container": "#c9e7f7",
        "on-secondary-container": "#395663",
        
        tertiary: "#565e78",
        "tertiary-dim": "#4a526c",
        "tertiary-fixed": "#ced6f5",
        "tertiary-fixed-dim": "#c0c8e6",
        "on-tertiary": "#f9f8ff",
        "on-tertiary-fixed": "#2f374f",
        "on-tertiary-fixed-variant": "#4b546d",
        "tertiary-container": "#ced6f5",
        "on-tertiary-container": "#424a63",
        
        // Surface colors
        surface: "#f7f9fb",
        "surface-dim": "#cfdce3",
        "surface-bright": "#f7f9fb",
        "surface-container-low": "#f0f4f7",
        "surface-container": "#e8eff3",
        "surface-container-high": "#e1e9ee",
        "surface-container-highest": "#d9e4ea",
        "surface-container-lowest": "#ffffff",
        "surface-tint": "#005eb5",
        
        background: "#f7f9fb",
        "on-background": "#2a3439",
        "on-surface": "#2a3439",
        "on-surface-variant": "#566166",
        "inverse-surface": "#0b0f10",
        "inverse-on-surface": "#9a9d9f",
        "inverse-primary": "#5c9efe",
        
        // Outline
        outline: "#717c82",
        "outline-variant": "#a9b4b9",
        
        // Error
        error: "#9f403d",
        "error-dim": "#4e0309",
        "error-container": "#fe8983",
        "on-error": "#fff7f6",
        "on-error-container": "#752121",
        
        // Slate for sidebar
        slate: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
        }
      },
      fontFamily: {
        headline: ["Manrope", "sans-serif"],
        body: ["Inter", "sans-serif"],
        label: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        full: "9999px",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "slide-down": "slideDown 0.5s ease-out",
        "scale-in": "scaleIn 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
}
