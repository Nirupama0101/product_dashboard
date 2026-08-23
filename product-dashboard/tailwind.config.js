/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#12141C',
          900: '#181B26',
          800: '#232633',
          700: '#2E3242',
          600: '#3F4457',
          500: '#5A5F75',
          400: '#8085A0',
          300: '#AAAFC4',
          200: '#D2D5E2',
          100: '#E9EBF3',
          50: '#F5F6FA',
        },
        signal: {
          DEFAULT: '#4C5FFF',
          dark: '#3846D6',
          light: '#EEF0FF',
        },
        good: '#1C9A6C',
        warn: '#C4841D',
        bad: '#D64545',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(18,20,28,0.04), 0 8px 24px -12px rgba(18,20,28,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
