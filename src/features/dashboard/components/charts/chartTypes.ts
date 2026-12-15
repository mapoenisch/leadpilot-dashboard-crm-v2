// Gemeinsame Typen und Farben der Tiefen-Diagramme (Designprobe, Teilauftrag 0).
import type { DatumInput, TimeDatumInput } from './depthGeometry';
import type { TimeSeriesResolution } from '../../data/dashboardData';
import type { TileTimeSeriesExtras } from '../../model/timeseries/types';

export interface DepthChartProps {
  /** Eindeutige ID je Kachel: SVG-Verläufe und Filter dürfen sich zwischen Kacheln nicht beeinflussen. */
  idPrefix: string;
  /** Optionale Kachel-ID für gemeinsamen Fadenkreuz-Store (Auftrag 164). */
  tileId?: string;
  data: readonly DatumInput[];
  unit: string;
  /** Zeitraum für den Tooltip, z. B. „Q3 2026“. */
  period: string;
  /** Kurzer Titel für die zugängliche Zusammenfassung. */
  title: string;
  reducedMotion: boolean;
  /** Nur Säulen/Balken: Ausrichtung (Standard senkrecht). */
  orientation?: 'vertical' | 'horizontal';
  /** Nur Ring/Kreis: ohne Aussparung als Kreis. */
  solid?: boolean;
  /**
   * Wert mit Einheit für Ablesezeile und zugängliche Kurzfassung (Auftrag 073, z. B. „3,0x“).
   * Ohne Angabe: deutsche Zahl plus Einheit wie in der Testkachel.
   */
  formatValue?: (value: number) => string;
  /** Dashboard-Kacheln: feste Legendenhöhe, damit Laden und fertige Darstellung gleich hoch sind. */
  stableLegend?: boolean;
}

export interface TimeDepthChartProps extends Omit<DepthChartProps, 'data'> {
  data: readonly (DatumInput | TimeDatumInput)[];
  resolution?: TimeSeriesResolution;
  windowEnd?: string;
  /** Auftrag 170: Vergleich, zweite Reihe, Erwartungsband und Heatmap-Daten. */
  extras?: TileTimeSeriesExtras;
}

export type DepthBarChartProps = TimeDepthChartProps;

/**
 * Anteilsfarben für Ring, Kreis und Legende: eine Türkis-Abstufung wie die Säulen (Entscheidung Marc,
 * 02.10.2026). Der größte Anteil ist am hellsten; auch der dunkelste Ton hält mindestens 3:1 zur Karte.
 * Auftrag 182b: Werte liegen als Tokens in global.css (--chart-seq-1 … --chart-seq-5, dark + light).
 */
export const SERIES_COLORS = [
  'var(--chart-seq-1)',
  'var(--chart-seq-2)',
  'var(--chart-seq-3)',
  'var(--chart-seq-4)',
  'var(--chart-seq-5)',
] as const;

/**
 * Farbe je Eintrag nach Anteilsgröße: der größte Wert bekommt den hellsten Ton, unabhängig von der
 * Reihenfolge der Daten. Gleich große Werte behalten ihre Reihenfolge.
 */
export function shareColors(values: readonly number[]): string[] {
  const order = values
    .map((value, index) => ({ value, index }))
    .sort((a, b) => b.value - a.value || a.index - b.index);
  const colors = new Array<string>(values.length);
  order.forEach((entry, rank) => {
    colors[entry.index] = seriesColor(rank);
  });
  return colors;
}

/** Mischt eine Farbe (Hex oder CSS-Token) mit Schwarz (t < 0) oder Weiß (t > 0); |t| zwischen 0 und 1. */
export function shadeColor(color: string, t: number): string {
  if (t === 0) return color;
  const target = t < 0 ? 'black' : 'white';
  const amount = Math.round(Math.min(1, Math.abs(t)) * 100);
  return `color-mix(in srgb, ${color} ${100 - amount}%, ${target})`;
}

/**
 * Ton für einen Größenrang. Ränge jenseits der Palette bleiben beim dunkelsten Ton statt wieder
 * hell zu beginnen: ein kleiner Anteil darf nie wie der größte aussehen (Fugen trennen die Segmente).
 */
export const seriesColor = (rank: number): string =>
  SERIES_COLORS[Math.min(Math.max(rank, 0), SERIES_COLORS.length - 1)] ?? SERIES_COLORS[0];

export const CHART_VIEWBOX = { width: 560, height: 280 } as const;
