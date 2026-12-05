/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3AA0DC',
          dark: '#2A86C0',
          light: '#E6F4FC',
          50: '#F0F8FD',
          100: '#E6F4FC',
          200: '#C9E8F8',
          300: '#9BD3EF',
          400: '#6BBAE0',
          500: '#3AA0DC',
          600: '#2A86C0',
          700: '#1F6A9E',
          800: '#18527D',
          900: '#123C5C',
        },
        charcoal: {
          DEFAULT: '#23262B',
          light: '#2E323A',
          dark: '#1A1D21',
        },
        surface: {
          DEFAULT: '#F5F7FA',
          light: '#FAFBFD',
        },
        success: '#1F9D55',
        warning: '#E8A13A',
        error: '#D64545',
        accent: '#3AA0DC',
      },
      fontFamily: {
        heading: ['Poppins', 'Noto Sans Gujarati', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'Noto Sans Gujarati', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(35,38,43,0.06), 0 1px 2px rgba(35,38,43,0.04)',
        'card-hover': '0 10px 25px -5px rgba(35,38,43,0.12), 0 8px 10px -6px rgba(35,38,43,0.08)',
        'soft': '0 2px 8px rgba(35,38,43,0.06)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideInRight: { '0%': { opacity: '0', transform: 'translateX(20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
};
