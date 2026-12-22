import type { Config } from 'tailwindcss';

// Design tokens from the design document. Names match the doc so code and spec stay in sync.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBF6EE',
        oat: '#F3EADB',
        line: '#E6DACB',
        walnut: '#3B2A1E',
        bark: '#7A6656',
        terracotta: { DEFAULT: '#B5562B', dark: '#A64F27' },
        apricot: '#E8A25C',
        pistachio: '#8A9A5B',
        raisin: '#6B2E2E',
      },
      borderRadius: { card: '12px' },
      fontFamily: {
        // Soft, rounded sans for headings; friendly sans for body; handwriting for the hand-made touches.
        display: ['"Nunito Variable"', 'Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
        sans: ['"Figtree Variable"', 'Figtree', 'system-ui', 'sans-serif'],
        hand: ['Kalam', 'cursive'],
        brand: ['Poppins', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      maxWidth: { content: '1200px' },
      boxShadow: {
        soft: '0 8px 24px -12px rgba(59,42,30,0.25)',
        drawer: '-16px 0 48px -16px rgba(59,42,30,0.35)',
      },
      keyframes: {
        bump: { '0%,100%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.35)' } },
        sheetup: { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
      },
      animation: { bump: 'bump 300ms ease-out', sheetup: 'sheetup 220ms ease-out' },
    },
  },
  plugins: [],
};
export default config;
