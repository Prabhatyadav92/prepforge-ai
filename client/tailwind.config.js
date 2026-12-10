/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080C15',
          900: '#0B0F19',
          850: '#111827',
          800: '#151C2C',
          700: '#1E293B',
        },
        brand: {
          purple: '#7C3AED',
          purpleHover: '#6D28D9',
          purpleSoft: 'rgba(124, 58, 237, 0.14)',
          blue: '#3B82F6',
          blueSoft: 'rgba(59, 130, 246, 0.14)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.35), 0 8px 24px rgba(2, 6, 23, 0.35)',
      },
    },
  },
  plugins: [],
};
