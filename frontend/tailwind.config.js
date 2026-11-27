/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F5EF',
        surface: '#FFFEFA',
        forest: {
          DEFAULT: '#183F35',
          hover: '#123229',
          light: '#1E5245',
        },
        sage: {
          50: '#F2F7F0',
          100: '#E4EDE1',
          200: '#DCE8D8',
          300: '#C4D9BE',
          400: '#A3C49A',
        },
        ink: {
          DEFAULT: '#202923',
          secondary: '#536158',
          tertiary: '#7A8A80',
          faint: '#A3B0A7',
        },
        border: {
          DEFAULT: '#E5E2D9',
          subtle: '#EDEBE4',
          strong: '#D1CEC5',
        },
        terra: {
          DEFAULT: '#B96549',
          hover: '#A45840',
          light: '#F3E0D8',
          50: '#FBF3EF',
        },
        status: {
          success: '#2D7A4F',
          'success-light': '#E8F5ED',
          warning: '#B8860B',
          'warning-light': '#FDF6E3',
          error: '#C1403D',
          'error-light': '#FBE9E9',
          info: '#3B7CB8',
          'info-light': '#E8F0F8',
          listening: '#2D7A4F',
          processing: '#3B7CB8',
          confirm: '#B8860B',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'Noto Sans Devanagari', 'serif'],
        sans: ['DM Sans', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '400' }],
        'title': ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '500' }],
        'heading': ['1.25rem', { lineHeight: '1.3', fontWeight: '500' }],
        'body': ['0.9375rem', { lineHeight: '1.6' }],
        'body-lg': ['1.0625rem', { lineHeight: '1.6' }],
        'support': ['0.8125rem', { lineHeight: '1.5' }],
        'label': ['0.75rem', { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.02em' }],
        'metric': ['1.5rem', { lineHeight: '1.2', fontWeight: '600' }],
      },
      spacing: {
        'gutter': '1rem',
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        'sm': '6px',
        'DEFAULT': '10px',
        'lg': '14px',
        'xl': '20px',
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(24,63,53,0.06)',
        'card': '0 2px 8px rgba(24,63,53,0.06), 0 0 1px rgba(24,63,53,0.1)',
        'elevated': '0 8px 24px rgba(24,63,53,0.08), 0 2px 8px rgba(24,63,53,0.04)',
        'mic': '0 4px 24px rgba(24,63,53,0.15)',
        'mic-active': '0 8px 40px rgba(45,122,79,0.25)',
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.5s ease-in-out infinite',
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.15', transform: 'scale(1.08)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      transitionDuration: {
        '250': '250ms',
      },
    },
  },
  plugins: [],
}
