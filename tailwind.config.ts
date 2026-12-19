import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          deep: '#073B4C',
          primary: '#073B4C',
          fresh: '#2F93A3',
        },
        harvest: '#C89A3A',
        cream: '#F7FBFC',
        'section-green': '#E0F7FA',
        surface: '#FFFFFF',
        ink: '#16343D',
        muted: '#5F747A',
        line: '#D4E8EC',
        danger: '#D9534F',
        warning: '#D89B2B',
        info: '#4F7F96',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        control: '12px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(7, 59, 76, 0.04), 0 8px 24px rgba(7, 59, 76, 0.06)',
      },
      maxWidth: {
        content: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
