// Auftrag 088 (Regel aus Paket D): Werte neben den 3D-Säulen folgen dem Textton statt fest Weiß,
// damit sie im hellen Modus lesbar sind. Codex PR #74: Werte innerhalb einer Säule und die Summe in
// der (immer dunklen) Ringaussparung bleiben weiß.
import { describe, expect, it } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import { Depth3dBarChart, valueLabelClass } from '../components/charts/Depth3dBarChart';
import { Depth3dDonutChart } from '../components/charts/Depth3dDonutChart';
import { useActiveDatum } from '../components/charts/ChartReadout';

const DATA = [
  { label: 'Q1', value: 10 },
  { label: 'Q2', value: 12 },
];
const PROPS = {
  idPrefix: 't',
  data: DATA,
  unit: 'Stück',
  period: '2025',
  title: 'T',
  reducedMotion: true,
};
const TEXT_TONE = 'fill-[var(--color-text-primary';

const boldTexts = (container: HTMLElement) =>
  [...container.querySelectorAll('svg text[font-weight="700"]')] as SVGTextElement[];

describe('Diagrammwerte: Textton außen, Weiß innen', () => {
  it('Säulen: Werte über der Säule im Textton', () => {
    const { container } = render(<Depth3dBarChart {...PROPS} />);
    const texts = boldTexts(container);
    expect(texts).toHaveLength(2);
    for (const text of texts) expect(text.getAttribute('class')).toContain(TEXT_TONE);
  });

  it('Säulen: Wert innerhalb einer bis zum Rand reichenden negativen Säule bleibt weiß', () => {
    const { container } = render(
      <Depth3dBarChart
        {...PROPS}
        data={[
          { label: 'A', value: 5 },
          { label: 'B', value: -100 },
        ]}
      />,
    );
    const negative = boldTexts(container).find((text) => text.textContent?.includes('100'));
    expect(negative?.getAttribute('class')).toBe('fill-white');
  });

  it('Balken: innen rechtsbündige Werte bleiben weiß', () => {
    expect(valueLabelClass(true)).toBe('fill-white');
    expect(valueLabelClass(false)).toContain(TEXT_TONE);
  });

  it('Ring: Summe in der dunklen Aussparung bleibt weiß', () => {
    const { container } = render(<Depth3dDonutChart {...PROPS} />);
    const sum = boldTexts(container)[0];
    // Review #251: Die Aussparung ist immer dunkel, deshalb var(--white) statt --color-text
    // (im Light-Theme wäre --color-text dunkel auf dunkel).
    expect(sum?.getAttribute('fill')).toBe('var(--white)');
  });
});

describe('useActiveDatum: Stabile Auswahl bei Zeitumstellung (Codex Review Finding)', () => {
  it('unterscheidet zwei Punkte mit identischem formatiertem Label anhand von at', () => {
    const points = [
      { label: '02:00', value: 10, at: '2026-10-25T00:00:00Z' },
      { label: '02:00', value: 20, at: '2026-10-25T01:00:00Z' },
    ];
    const { result } = renderHook(() => useActiveDatum(points));
    expect(result.current[0]).toBeNull();

    // Wähle zweiten Punkt (Index 1)
    act(() => {
      result.current[1](1);
    });
    // Muss stabil auf Index 1 bleiben und darf nicht auf 0 zurückspringen
    expect(result.current[0]).toBe(1);

    // Wähle ersten Punkt (Index 0)
    act(() => {
      result.current[1](0);
    });
    expect(result.current[0]).toBe(0);
  });
});

describe('Depth3dBarChart: Zeitreihen-Vollständigkeit (Codex Review Finding)', () => {
  it('erhält alle Zeitabschnitte einer 12-Wochen-Zeitreihe ohne Kürzung auf 10', () => {
    const twelveWeeks = Array.from({ length: 12 }, (_, i) => ({
      label: `Woche ${String(i + 1).padStart(2, '0')}`,
      value: i * 5,
      at: `2026-0${Math.floor(i / 4) + 1}-01T00:00:00Z`,
      status: 'belegt' as const,
    }));

    const { container } = render(
      <Depth3dBarChart
        idPrefix="time-series-bars"
        data={twelveWeeks}
        unit="Deals"
        period="Letzte 12 Wochen"
        title="CRM Zeitreihe"
        reducedMotion
      />,
    );

    // Es müssen alle 12 Säulen gerendert werden, nicht nur 10
    const bars = container.querySelectorAll('[data-testid="depth-bar"]');
    expect(bars).toHaveLength(12);
  });
});
