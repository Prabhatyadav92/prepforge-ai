/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#F5F4FC',
          card: '#FFFFFF',
          sidebar: '#FFFFFF',
          text: '#202039',
          muted: '#9695AA',
          lavender: '#EEEAFE',
          softPurple: '#F5F0FF',
          border: '#EBE9F3',
          success: '#56B99A',
        },
        navy: {
          950: '#FFFFFF',
          900: '#F5F4FC',
          850: '#FFFFFF',
          800: '#F5F0FF',
          700: '#EBE9F3',
        },
        brand: {
          purple: '#6657D9',
          purpleHover: '#5848C9',
          secondary: '#8B72E8',
          purpleSoft: '#EEEAFE',
          softPurple: '#F5F0FF',
          blue: '#8B72E8',
          blueSoft: '#EEEAFE',
          success: '#56B99A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(32, 32, 57, 0.04), 0 1px 3px rgba(102, 87, 217, 0.05)',
        soft: '0 4px 20px rgba(102, 87, 217, 0.08)',
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #8B72E8, #C18BEB)',
      },
    },
  },
  plugins: [],
};
