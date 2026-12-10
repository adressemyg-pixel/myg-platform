/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        myg: {
          50: '#F2F8F4',
          100: '#DCEEE5',
          200: '#A9D8C6',
          300: '#66B79A',
          400: '#2E9270',
          500: '#1D7354',
          600: '#15553E',
          700: '#0F3E2E',
          800: '#0B2E22',
          900: '#082018',
          950: '#04140E',
        },
        gold: {
          100: '#F6EBD3',
          200: '#EEDCB5',
          300: '#E7CB91',
          400: '#D9B76A',
          500: '#C9A24B',
          600: '#A9843A',
        },
        sand: {
          50: '#FBF8F1',
          100: '#F5EFE3',
          200: '#EBE1CF',
          300: '#DCCEB4',
        },
        ink: '#131A16',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(8,32,24,0.04), 0 12px 32px -12px rgba(8,32,24,0.18)',
        lift: '0 24px 60px -24px rgba(8,32,24,0.35)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        rise: 'rise .6s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .4s ease both',
      },
    },
  },
  plugins: [],
};
