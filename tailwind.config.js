/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Cairo"', '"Tajawal"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        heritage: {
          DEFAULT: '#006747',
          accent: '#00A86B'
        },
        crimson: {
          DEFAULT: '#8B0000',
          accent: '#DC143C'
        },
        sovereign: {
          DEFAULT: '#C5A572',
          accent: '#DFC293'
        },
        obsidian: '#080d1a'
      }
    }
  },
  plugins: []
};
