const forms = require('@tailwindcss/forms');
const containerQueries = require('@tailwindcss/container-queries');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx,mdx}',
    './App.tsx',
    './types.ts',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#5e8d83',
        'background-light': '#f7f7f7',
        'background-dark': '#171b1a',
        'surface-dark': '#1a222d',
        'surface-light': '#ffffff',
        'card-dark': '#1c242f',
        'subtle-dark': '#2a3441',
        'text-body': '#9da9b8',
        'text-muted': '#64748B',
      },
      fontFamily: {
        display: 'Inter, sans-serif',
        serif: ["'Noto Serif TC'", 'Merriweather', 'serif'],
        sans: ["'Noto Sans TC'", 'Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [forms, containerQueries],
};
