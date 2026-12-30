/** @type {import('tailwindcss').Config} */
const themed = (name) => `rgb(var(--${name}) / <alpha-value>)`;

const PAGE_ZOOM = 0.8;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: `${Math.round(1280 * PAGE_ZOOM)}px`, // 1024px
      '2xl': `${Math.round(1536 * PAGE_ZOOM)}px`, // 1229px
    },
    // Design system: square or 2px corners. Only dots, avatars and thin tracks stay round (`full`).
    borderRadius: {
      none: '0px',
      sm: '4px',
      DEFAULT: '6px',
      md: '8px', //   small tags
      lg: '12px', //  cards, panels, inputs, buttons, dashed slots (spec v2 wireframes)
      xl: '16px', //  pop-up windows
      '2xl': '20px',
      '3xl': '24px',
      full: '9999px', // pills, chips, dots
    },
    extend: {
      colors: {
        // Theme-aware surfaces (values live in src/styles/index.css)
        //   ink-950 main background · ink-900 primary surface / inner rows
        //   ink-850 raised surface  · ink-800 panel / card · ink-750 hover & selected
        ink: {
          950: themed('ink-950'),
          900: themed('ink-900'),
          850: themed('ink-850'),
          800: themed('ink-800'),
          750: themed('ink-750'),
        },
        // Page sections alternate between these two backgrounds.
        section: { a: themed('section-a'), b: themed('section-b') },
        line: {
          DEFAULT: themed('line'),
          strong: themed('line-strong'),
        },
        fg: {
          DEFAULT: themed('fg'),
          muted: themed('fg-muted'),
          subtle: themed('fg-subtle'),
        },
        accent: themed('accent-ink'),
        'mint-ink': themed('mint-ink'),
        'iris-ink': themed('iris-ink'),
        'coral-ink': themed('coral-ink'),
        // Rebrand Dec 2026: red leads, yellow is only a small accent. Values live in src/styles/index.css.
        brand: { DEFAULT: themed('brand'), press: themed('brand-press') },
        'on-brand': themed('on-brand'), // text on red
        sun: themed('sun'), //            yellow: dots, DEMO tag, small badges only
        night: themed('night'), //        text on yellow
        direct: themed('direct'),
        field: themed('field'),
        // Token names kept so existing classes keep working.
        iris: { DEFAULT: themed('iris-ink') }, // USA / Google: navy in light, white in dark
        mint: { DEFAULT: themed('mint-ink') }, // success green: text, outline, dots only
        coral: { DEFAULT: themed('coral-ink') }, // error / LIVE red
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        // Only used by the example creatives (Instagram / listing previews), which stay as supplied.
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
      maxWidth: {
        page: '1600px',
      },
      boxShadow: {
        // Soft lift on white cards (none in the dark theme) and a faint red glow for the selected state.
        card: 'var(--card-shadow)',
        bar: 'var(--bar-shadow)',
        glow: '0 0 0 3px rgb(var(--brand) / 0.14)',
      },
      letterSpacing: {
        caps: '0.14em',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        progress: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.35', transform: 'scale(0.8)' },
        },
        travel: { from: { 'stroke-dashoffset': '24' }, to: { 'stroke-dashoffset': '0' } },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-5px)' },
          '40%, 80%': { transform: 'translateX(5px)' },
        },
        'draw-line': { from: { 'stroke-dashoffset': '1' }, to: { 'stroke-dashoffset': '0' } },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'rise-in': 'rise-in 320ms ease-out both',
        'scale-in': 'scale-in 220ms ease-out both',
        progress: 'progress linear both',
        'pulse-dot': 'pulse-dot 1.4s ease-in-out infinite',
        travel: 'travel 1.2s linear infinite',
        'toast-in': 'toast-in 240ms ease-out both',
        shake: 'shake 380ms ease-in-out both',
        'draw-line': 'draw-line 900ms ease-out both',
      },
    },
  },
  plugins: [],
};
