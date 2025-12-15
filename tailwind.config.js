import type { Config } from 'tailwindcss'

export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        pesapal: {
          dark: '#2c5aa0',
          light: '#1e40af',
          accent: '#8b1538',
        },
      },
      gradients: {
        pesapal: 'linear-gradient(to right, #2c5aa0, #8b1538)',
      },
    },
  },
  plugins: [],
} satisfies Config