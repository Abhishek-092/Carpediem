/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#131417',
        surface: {
          DEFAULT: '#1B1D22',
          dim: '#17191E',
          raised: '#23262D',
          bright: '#2A2E37',
          ambient: 'rgba(27, 29, 34, 0.85)',
        },
        line: {
          DEFAULT: 'rgba(240, 237, 230, 0.08)',
          strong: 'rgba(240, 237, 230, 0.14)',
        },
        accent: {
          DEFAULT: '#E5A93B',
          soft: 'rgba(229, 169, 59, 0.12)',
          border: 'rgba(229, 169, 59, 0.35)',
          ink: '#14120D',
        },
        // Keep semantic aliases mapped cleanly so legacy pages harmonize automatically
        primary: {
          DEFAULT: '#E5A93B',
          container: '#E5A93B',
          glow: 'rgba(229, 169, 59, 0.12)',
          border: 'rgba(229, 169, 59, 0.28)',
        },
        secondary: {
          DEFAULT: '#6C94B8',
          container: '#6C94B8',
        },
        sage: {
          DEFAULT: '#5BA87E',
          soft: 'rgba(91, 168, 126, 0.12)',
        },
        danger: {
          DEFAULT: '#C96452',
          container: '#3D211D',
        },
        error: '#E08B7B',
        text: {
          main: '#F0EDE6',
          secondary: '#A19E95',
          muted: '#7B7870',
        },
      },
      fontFamily: {
        brand: ['var(--font-brand)', '"Cinzel"', 'Georgia', '"Palatino Linotype"', 'serif'],
        heading: ['var(--font-display)', '"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'monospace'],
        'h1-display': ['var(--font-display)', '"Bricolage Grotesque"', 'sans-serif'],
        'h2-header': ['var(--font-display)', '"Bricolage Grotesque"', 'sans-serif'],
        'label-caps': ['var(--font-body)', '"DM Sans"', 'sans-serif'],
        'data-mono': ['var(--font-mono)', '"JetBrains Mono"', 'monospace'],
        'body-main': ['var(--font-body)', '"DM Sans"', 'sans-serif'],
        'body-bold': ['var(--font-body)', '"DM Sans"', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '10px',
        xl: '14px',
        '2xl': '18px',
      },
    },
  },
  plugins: [],
};
