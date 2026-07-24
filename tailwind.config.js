/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff3f0',
          100: '#ffe4dc',
          200: '#ffcbb8',
          300: '#ffa68a',
          400: '#ff7452',
          500: '#ff4500',
          600: '#e63c00',
          700: '#bf3200',
          800: '#9c2a00',
          900: '#7a2100',
        },
        surface: {
          DEFAULT: '#1a1a2e',
          light: '#16213e',
          card: '#0f1724',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 5px #ff4500, 0 0 10px #ff4500' },
          to: { boxShadow: '0 0 20px #ff4500, 0 0 40px #ff4500' },
        },
        slideUp: {
          from: { transform: 'translateY(20px)', opacity: 0 },
          to: { transform: 'translateY(0)', opacity: 1 },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
