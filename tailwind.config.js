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
        background: 'rgb(var(--cd-bg) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--cd-surface) / <alpha-value>)',
          dim: 'rgb(var(--cd-surface-dim) / <alpha-value>)',
          raised: 'rgb(var(--cd-surface-raised) / <alpha-value>)',
          bright: 'rgb(var(--cd-surface-bright) / <alpha-value>)',
          ambient: 'var(--cd-surface-ambient)',
        },
        line: {
          DEFAULT: 'var(--cd-line)',
          strong: 'var(--cd-line-strong)',
        },
        accent: {
          DEFAULT: 'rgb(var(--cd-accent) / <alpha-value>)',
          soft: 'var(--cd-accent-soft)',
          border: 'var(--cd-accent-border)',
          ink: 'rgb(var(--cd-accent-ink) / <alpha-value>)',
        },
        // Keep semantic aliases mapped cleanly so legacy pages harmonize automatically
        primary: {
          DEFAULT: 'rgb(var(--cd-accent) / <alpha-value>)',
          container: 'rgb(var(--cd-accent) / <alpha-value>)',
          glow: 'var(--cd-accent-soft)',
          border: 'var(--cd-accent-border)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--cd-secondary) / <alpha-value>)',
          container: 'rgb(var(--cd-secondary) / <alpha-value>)',
        },
        sage: {
          DEFAULT: 'rgb(var(--cd-sage) / <alpha-value>)',
          soft: 'var(--cd-sage-soft)',
        },
        danger: {
          DEFAULT: 'rgb(var(--cd-danger) / <alpha-value>)',
          container: 'rgb(var(--cd-danger-container) / <alpha-value>)',
        },
        error: 'rgb(var(--cd-error) / <alpha-value>)',
        text: {
          main: 'rgb(var(--cd-text-main) / <alpha-value>)',
          secondary: 'rgb(var(--cd-text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--cd-text-muted) / <alpha-value>)',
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
