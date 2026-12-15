/**
 * LeadPilot V2 Management Chart Theme
 *
 * Präzises, technisches Enterprise-Cockpit-Theming basierend auf
 * den verbindlichen LeadPilot V2 Stilreferenzen.
 */

export const MANAGEMENT_CHART_THEME = {
  colors: {
    primary: 'var(--color-primary)', // Leitfarbe Cyan (Lichtkante, Hauptlinie)
    secondary: 'var(--color-primary-hover)', // Mint / Secondary
    warning: 'var(--color-accent)', // Orange (ausschließlich für Risiken, Abweichungen, negatives EBITDA)
    neutral: 'var(--color-text-muted)', // Semantisches gedämpftes Text-Token (dark & light)
    darkSurface: 'var(--color-bg)', // Tiefes Cockpit-Blaugrün
    darkBg: 'var(--color-bg-deep)', // Tooltip-Hintergrund
    grid: 'color-mix(in srgb, var(--color-primary) 8%, transparent)', // Reduziertes horizontales Grid
    gridStrong: 'color-mix(in srgb, var(--color-primary) 16%, transparent)',
    border: 'color-mix(in srgb, var(--color-primary) 20%, transparent)',
    glow: 'color-mix(in srgb, var(--color-primary) 15%, transparent)',
  },
  typography: {
    fontFamily:
      "var(--font-sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)",
    fontSizeXs: 10,
    fontSizeSm: 11,
    fontSizeMd: 12,
  },
  gradients: {
    cyanArea: {
      id: 'mgmtCyanAreaGrad',
      from: 'color-mix(in srgb, var(--color-primary) 28%, transparent)',
      to: 'color-mix(in srgb, var(--color-primary) 1%, transparent)',
    },
    orangeArea: {
      id: 'mgmtOrangeAreaGrad',
      from: 'color-mix(in srgb, var(--color-accent) 28%, transparent)',
      to: 'color-mix(in srgb, var(--color-accent) 1%, transparent)',
    },
  },
} as const;

export function formatManagementMetric(val: number, unit?: string): string {
  if (val === undefined || val === null || isNaN(val)) return '—';

  if (Math.abs(val) >= 1000000) {
    return `${(val / 1000000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio. €`;
  }
  if (Math.abs(val) >= 1000) {
    return `${(val / 1000).toLocaleString('de-DE', { maximumFractionDigits: 0 })} k${unit ? ' ' + unit : '€'}`;
  }
  return `${val.toLocaleString('de-DE')}${unit ? ' ' + unit : ' €'}`;
}
