import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#2BBFBF', deep: '#0F7F85', soft: '#CFEFF0', mist: '#E4F8F8' },
        ink: '#0B2E33',
        sun: '#F7D43A',
        coral: '#F58A3A',
        berry: '#E8423A',
        leaf: '#4CAF50',
        sky: '#3B9ED8',
      },
      fontFamily: {
        display: ['Fredoka', 'sans-serif'],
        body: ['Nunito', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
