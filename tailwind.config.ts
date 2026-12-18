import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          deep: '#143D2A',
          primary: '#1F5A3A',
          fresh: '#5F8F68',
        },
        harvest: '#C89A3A',
        cream: '#FAF8F3',
        'section-green': '#F3F5EF',
        surface: '#FFFFFF',
        ink: '#1F2A22',
        muted: '#5E6A61',
        line: '#E4E7DF',
        danger: '#C84B3A',
        warning: '#C89A3A',
        info: '#3F6F8F',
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
        soft: '0 1px 2px rgba(20, 83, 45, 0.04), 0 8px 24px rgba(20, 83, 45, 0.06)',
      },
      maxWidth: {
        content: '1280px',
      },
    },
  },
  plugins: [],
};

export default config;
