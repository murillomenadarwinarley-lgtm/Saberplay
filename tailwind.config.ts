import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  safelist: [
    { pattern: /(bg|text|border)-(duo|duo2|duo3|duo4)(\/\d+)?/ },
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        sans: ["Nunito", "system-ui", "sans-serif"],
        display: ["Nunito", "system-ui", "sans-serif"],
      },
      colors: {
        duo: {
          DEFAULT: "#58CC02",
          light: "#89E219",
          dark: "#3F9E00",
          bg: "#E5F5D6",
        },
        duo2: {
          DEFAULT: "#FFC800",
          light: "#FFD633",
          dark: "#D4A300",
          bg: "#FFF4CC",
        },
        duo3: {
          DEFAULT: "#1CB0F6",
          light: "#4DC4F9",
          dark: "#0D8EC4",
          bg: "#D4F0FD",
        },
        duo4: {
          DEFAULT: "#FF4B4B",
          light: "#FF7373",
          dark: "#CC1F1F",
          bg: "#FFD6D6",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#58CC02",
          foreground: "#FFFFFF",
          glow: "#89E219",
        },
        secondary: {
          DEFAULT: "#FFC800",
          foreground: "#3C3C3C",
        },
        destructive: {
          DEFAULT: "#FF4B4B",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "#1CB0F6",
          foreground: "#FFFFFF",
        },
        info: {
          DEFAULT: "#1CB0F6",
          foreground: "#FFFFFF",
        },
        success: {
          DEFAULT: "#58CC02",
          foreground: "#FFFFFF",
        },
        warning: {
          DEFAULT: "#FFC800",
          foreground: "#3C3C3C",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "1.25rem",
        md: "1rem",
        sm: "0.75rem",
      },
      boxShadow: {
        'duo': '0 4px 0 0 rgba(0,0,0,0.15)',
        'duo-primary': '0 4px 0 0 #3F9E00',
        'duo-secondary': '0 4px 0 0 #D4A300',
        'duo-accent': '0 4px 0 0 #0D8EC4',
        'duo-card': '0 2px 12px rgba(0,0,0,0.08)',
        'duo-hover': '0 6px 20px rgba(0,0,0,0.12)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "bounce-in": {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "50%": { transform: "scale(1.05)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "shake": {
          "0%,100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-8px)" },
          "40%": { transform: "translateX(8px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        "confetti-fall": {
          "0%": { transform: "translateY(-10px) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(100px) rotate(720deg)", opacity: "0" },
        },
        "pulse-glow": {
          "0%,100%": { boxShadow: "0 0 20px rgba(88,204,2,0.4)" },
          "50%": { boxShadow: "0 0 40px rgba(88,204,2,0.8)" },
        },
        "float": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "wiggle": {
          "0%,100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-3deg)" },
          "75%": { transform: "rotate(3deg)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "bounce-in": "bounce-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "shake": "shake 0.5s ease-in-out",
        "confetti-fall": "confetti-fall 1s ease-out both",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "float": "float 4s ease-in-out infinite",
        "pop-in": "pop-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "wiggle": "wiggle 0.5s ease-in-out",
        "fade-in-up": "fade-in-up 0.6s ease-out both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
