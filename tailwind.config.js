/** Höchste Startzeile im Dashboard-Raster (Auftrag 174b, K6). */
const GRID_MAX_ROW_START = 200;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: {
    hoverOnlyWhenSupported: true,
  },
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg)',
        'background-deep': 'var(--color-bg-deep)',
        // Rohfarben-Basis (keine Default-Kollision: bg-black/bg-white/text-black
        // werden repo-weit nicht genutzt; white == Tailwind-Default).
        black: 'var(--black)',
        white: 'var(--white)',
        charcoal: 'var(--charcoal)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          raised: 'var(--color-surface-raised)',
          glass: 'var(--color-surface-glass)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          soft: 'var(--color-border-soft)',
          glass: 'var(--color-border-glass)',
        },
        text: {
          DEFAULT: 'var(--color-text)',
          muted: 'var(--color-text-muted)',
          inverse: 'var(--color-text-inverse)',
        },
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          soft: 'var(--color-primary-soft)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          hover: 'var(--color-accent-hover)',
          soft: 'var(--color-accent-soft)',
          'soft-fill': 'var(--color-accent-soft-fill)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          soft: 'var(--color-success-soft)',
        },
        error: {
          DEFAULT: 'var(--color-error)',
          soft: 'var(--color-error-soft)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          soft: 'var(--color-warning-soft)',
        },
        // Marken-Rohfarben (Charts/Domain): keine Default-Skalen-Nutzung im
        // Repo (verifiziert), daher eigene Gruppen statt Skalen-Overwrite.
        cyan: {
          DEFAULT: 'var(--cyan)',
          light: 'var(--cyan-light)',
          a12: 'var(--cyan-a12)',
        },
        orange: {
          DEFAULT: 'var(--orange)',
          light: 'var(--orange-light)',
          soft: 'var(--orange-soft)',
          a14: 'var(--orange-a14)',
        },
        coral: {
          DEFAULT: 'var(--coral-red)',
          a14: 'var(--coral-red-a14)',
        },
        mint: {
          DEFAULT: 'var(--mint-green)',
          a14: 'var(--mint-green-a14)',
        },
      },
      fontFamily: {
        display: 'var(--font-display)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      // Auftrag 175 (B4): Feste Typo-Skala mit Stufenabstand >= 1,2 : 1
      fontSize: {
        badge: ['var(--text-badge)', { lineHeight: '1.35' }],
        meta: ['var(--text-meta)', { lineHeight: '1.45' }],
        'body-sm': ['var(--text-body-sm)', { lineHeight: '1.45' }],
        body: ['var(--text-body)', { lineHeight: '1.45' }],
        'dash-title': ['var(--text-title)', { lineHeight: '1.35' }],
        'kpi-tile': ['var(--text-kpi-tile)', { lineHeight: '1.25' }],
        kpi: ['var(--text-kpi)', { lineHeight: '1.15' }],
        'kpi-hero': ['var(--text-kpi-hero)', { lineHeight: '1.1' }],
      },
      spacing: {
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        8: 'var(--space-8)',
        10: 'var(--space-10)',
        12: 'var(--space-12)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        modal: 'var(--shadow-modal)',
        'glow-cyan': 'var(--shadow-glow-cyan)',
        'glow-cyan-strong': 'var(--shadow-glow-cyan-strong)',
        'glow-orange': 'var(--shadow-glow-orange)',
        // focus-ring ist ein kompletter Shadow-Wert (wird als boxShadow
        // verwendet, nicht als Ring-Farbe) — daher hier, nicht ringColor.
        'focus-ring': 'var(--focus-ring)',
      },
      // Nacharbeit 054 (Sidebar-Regression): KEIN var()-Token hier —
      // Tailwind wickelt den Wert in blur(...) ein, also würde
      // var(--backdrop-blur) zu blur(blur(12px)) (ungültig → kein Filter).
      // px-Werte duplizieren bewusst die --backdrop-blur-Tokens aus
      // global.css (dort dokumentiert); Ergebnis identisch: blur(12px).
      backdropBlur: {
        DEFAULT: '12px',
        sm: '8px',
      },
      // Auftrag 174b (K6): Rasterzeilen des Dashboard-Editors über 13 hinaus. Tailwind kennt
      // standardmäßig nur row-start-1 bis 13; tiefere Kacheln fielen ohne Klasse in die
      // automatische Platzierung und sprangen z. B. unter die Ziehvorschau.
      gridRowStart: Object.fromEntries(
        Array.from({ length: GRID_MAX_ROW_START - 13 }, (_, i) => [String(i + 14), String(i + 14)]),
      ),
    },
  },
  // Die Klassen entstehen zur Laufzeit (`row-start-${n}`) und stehen nicht im Quelltext.
  safelist: [{ pattern: /^row-start-([1-9]|[1-9]\d|1\d\d|200)$/ }],
  // G39 Welle 1 (Auftrag 054, Block B): Container Queries für
  // layouts, die von ihrer eigenen Breite (nicht Viewport) abhängen
  // (executiveCockpit-Grids neben ein-/ausblendbarer Sidebar).
};
