// Säulen und Balken mit Tiefe (Designprobe Teilauftrag 0, übernommen in Auftrag 073).
// Stil nach dem bestehenden Funnel (LiveFunnelBarChart): helle Oberkante, dunklere Seitenfläche,
// Verlauf von hell nach dunkel, dezentes Leuchten am Boden. Eigenständige Weiterentwicklung,
// der bestehende Funnel bleibt unverändert. Nullwerte erhalten keine Fläche, nur eine Markierung
// auf der Nullachse, damit kein Betrag vorgetäuscht wird. Negative Werte reichen unter bzw. links
// der Nullachse (Plan §4, Auftrag 073).
import { useMemo } from 'react';
import { MANAGEMENT_CHART_THEME } from '@/components/ui/charts/managementChartTheme';
import {
  ChartReadout,
  ChartSummary,
  LegendButtons,
  ScrollableChart,
  useActiveDatum,
} from './ChartReadout';
import { CHART_VIEWBOX } from './chartTypes';
import type { DepthBarChartProps } from './chartTypes';

import {
  formatAxis,
  formatAxisTickLabel,
  formatDe,
  layoutBars,
  layoutHBars,
  niceSignedScale,
  shortenLabel,
  summarizeSeries,
} from './depthGeometry';

const AREA = { left: 56, top: 34, width: 480, height: 190 };
const H_AREA = { left: 96, top: 14, width: 400, height: 210 };
const THEME = MANAGEMENT_CHART_THEME.colors;
/** Linker Rand der Balkenansicht fasst etwa 14 Zeichen; längere Stufennamen werden gekürzt. */
const H_LABEL_MAX = 14;
/** Mehr Kategorien passen nicht lesbar in die feste Zeichenfläche; der Rest steht in der Tabelle. */
const MAX_VERTICAL = 10;
const MAX_HORIZONTAL = 12;
/** Kategorien stehen bei baseline + 18; darüber bleibt Abstand für die Wertbeschriftung. */
const CATEGORY_CLEARANCE = 6;

/**
 * Wert negativer Säulen: unter dem Säulenende, solange er die Kategorie darunter nicht berührt;
 * reicht die Säule bis an den unteren Rand, steht er innerhalb der Säule.
 */
export function negativeLabelY(bottom: number, baseline: number): number {
  const below = bottom + 14;
  return below <= baseline + CATEGORY_CLEARANCE ? below : bottom - 6;
}

/**
 * Auftrag 088 / Codex PR #74: Werte neben der Säule folgen dem Textton (heller Modus lesbar); Werte
 * innerhalb der Säule liegen auf dem festen Türkisverlauf und bleiben deshalb weiß.
 */
export const valueLabelClass = (inside: boolean) =>
  inside ? 'fill-white' : 'fill-[var(--color-text-primary)]';

/**
 * Wert am Balkenende: rechts daneben, solange er in die Zeichenfläche passt; sonst rechtsbündig
 * innerhalb des Balkens (positive Werte am rechten Rand, rein negative Reihen an der Nullachse).
 */
export function hValueLabel(edge: number, chars: number): { x: number; anchor: 'start' | 'end' } {
  const start = edge + 8;
  if (start + chars * 7 <= CHART_VIEWBOX.width - 4) return { x: start, anchor: 'start' };
  return { x: edge - 6, anchor: 'end' };
}

export function Depth3dBarChart({
  idPrefix,
  data: allData,
  unit,
  period,
  title,
  reducedMotion,
  formatValue,
  stableLegend = false,
  orientation = 'vertical',
}: DepthBarChartProps) {
  const horizontal = orientation === 'horizontal';
  // Dashboard-Kacheln (formatValue gesetzt): kompakte Achsenwerte; die Testkachel bleibt unverändert.
  const axisLabel = formatValue ? formatAxis : formatDe;
  const isTimeSeries = useMemo(
    () => allData.some((d) => d.value === null || 'status' in d || 'at' in d),
    [allData],
  );
  const limit = horizontal ? MAX_HORIZONTAL : MAX_VERTICAL;
  // Mehr als `limit` Kategorien: bei gewöhnlichen Kategorien die größten nach Wert, bei Zeitreihen vollständiges Fenster.
  const data = useMemo(() => {
    if (isTimeSeries || allData.length <= limit) return allData;
    return [...allData].sort((a, b) => (b.value ?? 0) - (a.value ?? 0)).slice(0, limit);
  }, [allData, limit, isTimeSeries]);
  const omitted = allData.length - data.length;
  // Spaltenbreite bestimmt, wie viele Zeichen eine senkrechte Kategorie fassen darf (6 px je Zeichen).
  const columnLabelMax = Math.max(4, Math.floor(AREA.width / Math.max(data.length, 1) / 6));
  const [active, setActive] = useActiveDatum(data);
  const scale = useMemo(() => {
    const values = data
      .map((d) => d.value)
      .filter((v): v is number => v !== null && Number.isFinite(v));
    const min = values.length > 0 ? Math.min(...values, 0) : 0;
    const max = values.length > 0 ? Math.max(...values, 0) : 0;
    return niceSignedScale(min, max);
  }, [data]);

  const bars = useMemo(() => layoutBars(data, AREA, scale), [data, scale]);
  const hBars = useMemo(() => layoutHBars(data, H_AREA, scale), [data, scale]);
  const span = scale.max - scale.min;
  const baseline = AREA.top + AREA.height;
  const front = `${idPrefix}-front`;
  const glow = `${idPrefix}-glow`;
  const summaryId = `${idPrefix}-summary`;
  const summary = useMemo(
    () => summarizeSeries(allData, unit, period, isTimeSeries ? 'trend' : 'ranking', formatValue),
    [allData, unit, period, isTimeSeries, formatValue],
  );
  const transition = reducedMotion ? '' : 'transition-opacity duration-150';

  return (
    <div
      className="flex flex-col gap-[10px]"
      data-testid={horizontal ? 'depth-hbar-chart' : 'depth-bar-chart'}
    >
      <ScrollableChart
        label={`${title}: ${horizontal ? 'Balken' : 'Säulen'}, waagerecht scrollbar`}
      >
        <svg
          viewBox={`0 0 ${CHART_VIEWBOX.width} ${CHART_VIEWBOX.height}`}
          width="100%"
          role="img"
          aria-label={`${title}: ${horizontal ? 'Balken' : 'Säulen'}`}
          aria-describedby={summaryId}
          className="block h-auto w-full min-w-[560px]"
          onMouseLeave={() => setActive(null)}
        >
          <defs>
            <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="color-mix(in srgb, var(--chart-cat-1) 65%, white)"
                stopOpacity="0.95"
              />
              <stop
                offset="100%"
                stopColor="color-mix(in srgb, var(--chart-cat-1) 40%, black)"
                stopOpacity="0.9"
              />
            </linearGradient>
            <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {scale.ticks.map((tick) => {
            if (horizontal) {
              const x = H_AREA.left + ((tick - scale.min) / span) * H_AREA.width;
              return (
                <g key={tick}>
                  <line
                    x1={x}
                    x2={x}
                    y1={H_AREA.top}
                    y2={H_AREA.top + H_AREA.height}
                    stroke={tick === 0 ? THEME.border : THEME.grid}
                    strokeDasharray={tick === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={x}
                    y={H_AREA.top + H_AREA.height + 18}
                    textAnchor="middle"
                    fontSize="14"
                    fill={THEME.neutral}
                  >
                    {axisLabel(tick)}
                  </text>
                </g>
              );
            }
            const y = AREA.top + ((scale.max - tick) / span) * AREA.height;
            return (
              <g key={tick}>
                <line
                  x1={AREA.left}
                  x2={AREA.left + AREA.width}
                  y1={y}
                  y2={y}
                  stroke={tick === 0 ? THEME.border : THEME.grid}
                  strokeDasharray={tick === 0 ? undefined : '3 4'}
                />
                <text
                  x={AREA.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="14"
                  fill={THEME.neutral}
                >
                  {axisLabel(tick)}
                </text>
              </g>
            );
          })}

          {horizontal
            ? hBars.map((bar) => {
                const dimmed = active !== null && active !== bar.index;
                const frontThickness = bar.thickness - bar.depth;
                const top = bar.y + bar.depth;
                const right = bar.x + bar.length;
                const cy = top + frontThickness / 2;
                const valText = bar.value === null ? '–' : formatDe(bar.value);
                const valueLabel = hValueLabel(
                  bar.negative ? bar.zero : right + bar.depth,
                  valText.length,
                );
                return (
                  <g
                    key={bar.label}
                    data-testid="depth-bar"
                    data-active={active === bar.index ? 'true' : 'false'}
                    opacity={dimmed ? 0.45 : 1}
                    className={transition}
                    onMouseEnter={() => setActive(bar.index)}
                  >
                    {bar.length > 0 ? (
                      <>
                        <rect
                          x={bar.x}
                          y={top}
                          width={bar.length}
                          height={frontThickness}
                          fill={`url(#${front})`}
                          stroke="var(--color-primary-hover)"
                          strokeWidth="1"
                        />
                        <polygon
                          points={
                            bar.negative
                              ? `${bar.x},${top} ${bar.x - bar.depth},${bar.y} ${right - bar.depth},${bar.y} ${right},${top}`
                              : `${bar.x},${top} ${bar.x + bar.depth},${bar.y} ${right + bar.depth},${bar.y} ${right},${top}`
                          }
                          fill="color-mix(in srgb, var(--chart-cat-1) 25%, white)"
                          stroke="var(--color-primary-hover)"
                          strokeWidth="1"
                        />
                        <polygon
                          points={
                            bar.negative
                              ? `${bar.x},${top} ${bar.x - bar.depth},${bar.y} ${bar.x - bar.depth},${bar.y + frontThickness} ${bar.x},${top + frontThickness}`
                              : `${right},${top} ${right + bar.depth},${bar.y} ${right + bar.depth},${bar.y + frontThickness} ${right},${top + frontThickness}`
                          }
                          fill="color-mix(in srgb, var(--chart-cat-1) 55%, black)"
                          stroke="color-mix(in srgb, var(--chart-cat-1) 65%, black)"
                          strokeWidth="0.8"
                        />
                      </>
                    ) : (
                      <line
                        x1={bar.zero}
                        x2={bar.zero}
                        y1={top}
                        y2={top + frontThickness}
                        stroke={
                          bar.value === null ? 'var(--color-border)' : 'var(--color-primary-hover)'
                        }
                        strokeWidth="2"
                        strokeDasharray={bar.value === null ? '2 2' : undefined}
                      />
                    )}
                    <text
                      x={H_AREA.left - 8}
                      y={cy + 4}
                      textAnchor="end"
                      fontSize="14"
                      fill={THEME.neutral}
                    >
                      <title>{bar.label}</title>
                      {shortenLabel(bar.label, H_LABEL_MAX)}
                    </text>
                    <text
                      x={valueLabel.x}
                      y={cy + 4}
                      textAnchor={valueLabel.anchor}
                      fontSize="11.5"
                      fontWeight="700"
                      className={valueLabelClass(valueLabel.anchor === 'end')}
                      fontFamily="var(--font-mono, monospace)"
                    >
                      {valText}
                    </text>
                  </g>
                );
              })
            : bars.map((bar) => {
                const frontWidth = bar.width - bar.depth;
                const dimmed = active !== null && active !== bar.index;
                const cx = bar.x + frontWidth / 2;
                const hasArea = bar.value !== null && bar.height > 0;
                return (
                  <g
                    key={bar.label}
                    data-testid="depth-bar"
                    data-active={active === bar.index ? 'true' : 'false'}
                    opacity={dimmed ? 0.45 : 1}
                    className={transition}
                    onMouseEnter={() => setActive(bar.index)}
                  >
                    {hasArea ? (
                      <>
                        <ellipse
                          cx={cx}
                          cy={bar.zero}
                          rx={Math.max(frontWidth * 0.55, 12)}
                          ry={3.5}
                          fill={THEME.glow}
                          filter={`url(#${glow})`}
                          opacity={active === bar.index ? 0.95 : 0.65}
                        />
                        <rect
                          x={bar.x}
                          y={bar.y}
                          width={frontWidth}
                          height={bar.height}
                          fill={`url(#${front})`}
                          stroke={THEME.secondary}
                          strokeWidth="1"
                        />
                        <polygon
                          points={`${bar.x},${bar.y} ${bar.x + bar.depth},${bar.y - bar.depth} ${bar.x + bar.width},${bar.y - bar.depth} ${bar.x + frontWidth},${bar.y}`}
                          fill="color-mix(in srgb, var(--chart-cat-1) 25%, white)"
                          stroke="var(--color-primary-hover)"
                          strokeWidth="1"
                        />
                        <polygon
                          points={`${bar.x + frontWidth},${bar.y} ${bar.x + bar.width},${bar.y - bar.depth} ${bar.x + bar.width},${bar.y + bar.height - bar.depth} ${bar.x + frontWidth},${bar.y + bar.height}`}
                          fill="color-mix(in srgb, var(--chart-cat-1) 55%, black)"
                          stroke="color-mix(in srgb, var(--chart-cat-1) 65%, black)"
                          strokeWidth="0.8"
                        />
                      </>
                    ) : (
                      <line
                        x1={bar.x}
                        x2={bar.x + frontWidth}
                        y1={bar.zero}
                        y2={bar.zero}
                        stroke={
                          bar.value === null ? 'var(--color-border)' : 'var(--color-primary-hover)'
                        }
                        strokeWidth="2"
                        strokeDasharray={bar.value === null ? '2 2' : undefined}
                      />
                    )}
                    <text
                      x={cx}
                      y={
                        bar.negative
                          ? negativeLabelY(bar.y + bar.height, baseline)
                          : bar.y - (hasArea ? bar.depth : 0) - 6
                      }
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      className={valueLabelClass(
                        bar.negative &&
                          negativeLabelY(bar.y + bar.height, baseline) < bar.y + bar.height,
                      )}
                      fontFamily="var(--font-mono, monospace)"
                    >
                      {bar.value === null ? '–' : axisLabel(bar.value)}
                    </text>
                    {bar.index % (bars.length > 16 ? 4 : bars.length > 7 ? 2 : 1) === 0 ? (
                      <text
                        x={cx}
                        y={baseline + 18}
                        textAnchor="middle"
                        fontSize="14"
                        fill={THEME.neutral}
                      >
                        <title>{bar.label}</title>
                        {shortenLabel(formatAxisTickLabel(bar.label), columnLabelMax)}
                      </text>
                    ) : null}
                  </g>
                );
              })}
        </svg>
      </ScrollableChart>
      <ChartSummary id={summaryId} text={summary} />
      <ChartReadout
        entry={active === null ? null : (data[active] ?? null)}
        unit={unit}
        formatValue={formatValue}
        period={period}
        stableHeight={stableLegend}
        idleText={
          omitted > 0
            ? `Die ${data.length} größten von ${allData.length} Kategorien dargestellt, alle Werte stehen in der Tabelle.`
            : undefined
        }
      />
      <LegendButtons
        stableHeight={stableLegend}
        data={data}
        activeIndex={active}
        onSelect={setActive}
        ariaLabel={horizontal ? 'Balken wählen' : 'Säule wählen'}
      />
    </div>
  );
}
