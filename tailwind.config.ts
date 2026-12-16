import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          deep: '#14532D',
          primary: '#166534',
          fresh: '#22C55E',
        },
        harvest: '#F59E0B',
        cream: '#FAF7F0',
        'section-green': '#F1F5EC',
        surface: '#FFFFFF',
        ink: '#1C2A1E',
        muted: '#5F6F61',
        line: '#E3E8DD',
        danger: '#DC2626',
        warning: '#D97706',
        info: '#2563EB',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'Hind Siliguri', 'system-ui', 'sans-serif'],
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
