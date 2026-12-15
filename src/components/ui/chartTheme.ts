/**
 * Central Data-Viz Theme & Design Tokens for LeadPilot
 * Strictly references CSS Custom Properties from ARCHITECTURE_DECISIONS.md & src/styles/global.css.
 * Maintains Dark Forest Green, Cyan primary action, Orange risk/warning semantics.
 */

export const CHART_THEME = {
  colors: {
    // Primary brand & active actions (Cyan)
    primary: 'var(--color-primary)',
    primaryHover: 'var(--color-primary-hover)',
    primarySoft: 'var(--color-primary-soft)',
    primaryRgba: (alpha: number) =>
      `color-mix(in srgb, var(--color-primary) ${alpha * 100}%, transparent)`,

    // Accents & Targets
    accent: 'var(--color-accent)',
    accentHover: 'var(--color-accent-hover)',
    accentSoft: 'var(--color-accent-soft)',

    // Success / Target Met (Mint Green)
    success: 'var(--color-success)',
    successSoft: 'var(--color-success-soft)',

    // Warning / Risk / Churn / Downward delta (Orange strictly for risk/warnings)
    warning: 'var(--color-warning)',
    warningSoft: 'var(--color-warning-soft)',

    // Neutral / Grid / Axis (Dark Forest Green space)
    border: 'var(--color-border)',
    borderSoft: 'var(--color-border-soft)',
    gridStroke: 'var(--color-border-soft)',
    gridStrokeDashed: '3 3',

    // Surfaces & Backgrounds
    surface: 'var(--color-surface)',
    surfaceRaised: 'var(--color-surface-raised)',
    bg: 'var(--color-bg)',
    bgDeep: 'var(--color-bg-deep)',
    tooltipBg: 'var(--color-bg-deep)',

    // Fixed foregrounds for permanently dark chart surfaces (kiosk, tooltips, topology).
    onDarkText: 'var(--chart-on-dark-text)',
    onDarkMuted: 'var(--chart-on-dark-muted)',
    onDarkAccent: 'var(--chart-on-dark-accent)',
    onDarkWarning: 'var(--chart-on-dark-warning)',
    onDarkDanger: 'var(--chart-on-dark-danger)',

    // Typography
    text: 'var(--color-text)',
    textMuted: 'var(--color-text-muted)',
    textInverse: 'var(--color-text-inverse)',
  },

  // Color palette for multi-series charts (Auftrag 182b): central categorical tokens,
  // dark and light values defined in global.css.
  seriesPalette: [
    'var(--chart-cat-1)',
    'var(--chart-cat-2)',
    'var(--chart-cat-3)',
    'var(--chart-cat-4)',
    'var(--chart-cat-5)',
    'var(--chart-cat-6)',
    'var(--chart-cat-7)',
    'var(--chart-cat-8)',
    'var(--chart-cat-muted)',
  ],

  typography: {
    fontDisplay: 'var(--font-display)',
    fontBody: 'var(--font-body)',
    fontMono: 'var(--font-mono)',
    titleSize: '15px',
    subtitleSize: '12px',
    axisLabelSize: '10.5px',
    valueSize: '13px',
    tooltipSize: '12px',
  },

  transitions: {
    default: 'all 200ms cubic-bezier(0.16, 1, 0.3, 1)',
    path: 'stroke-dashoffset 400ms ease, opacity 200ms ease',
    bar: 'height 300ms cubic-bezier(0.16, 1, 0.3, 1), transform 200ms ease',
  },
};

/**
 * Format numeric metric with German locale formatting and optional unit
 */
export function formatChartMetric(val: number, unit?: string): string {
  if (isNaN(val) || val === null || val === undefined) return '–';
  const numStr = Math.round(val).toLocaleString('de-DE');
  return unit ? `${numStr} ${unit}`.trim() : numStr;
}

/**
 * Format currency in EUR
 */
export function formatChartCurrency(val: number): string {
  if (isNaN(val) || val === null || val === undefined) return '– €';
  return `${Math.round(val).toLocaleString('de-DE')} €`;
}

/**
 * Format percentage
 */
export function formatChartPercent(val: number, decimals: number = 1): string {
  if (isNaN(val) || val === null || val === undefined) return '– %';
  return `${val.toFixed(decimals).replace('.', ',')} %`;
}
