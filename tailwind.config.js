/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0066FF',
          cyan: '#2EB1FF',
          yellow: '#F4DC00',
          dark: '#333333',
        },
        surface: {
          900: '#060a13',
          800: '#0a0e1a',
          700: '#0f1525',
          600: '#151d30',
          500: '#1a2540',
          400: '#223050',
          300: '#2a3a60',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(0, 102, 255, 0.15)',
        'glow-cyan': '0 0 20px rgba(46, 177, 255, 0.15)',
        'glow-yellow': '0 0 20px rgba(244, 220, 0, 0.15)',
        'glow-lg': '0 0 40px rgba(0, 102, 255, 0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
