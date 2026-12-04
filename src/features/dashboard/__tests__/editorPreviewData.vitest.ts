// Auftrag 175 (B2): Vorschauwerte aus dem Katalog statt Platzhalterwerten (1234 / 3,2).
import { describe, expect, it } from 'vitest';
import { getActiveEntries } from '../model/dashboardCatalog';
import { resolveBaseline } from '../data/resolveBaseline';
import { resolveCombination } from '../data/resolveCombination';
import { resolveEditorPreviewData } from '../preview/editorPreviewData';
import type { DashboardTileConfig } from '../model/dashboardConfig';

function makeTile(catalogId: string): DashboardTileConfig {
  return {
    tileId: `test_${catalogId}`,
    catalogId,
    view: 'zahl',
    size: 'mittel',
    filterMode: 'dashboard',
  };
}

describe('useEditorPreviewData (Auftrag 175 B2)', () => {
  const activeEntries = getActiveEntries();

  it('liefert für alle aktiven Baseline-Einträge den exakten Katalog-Referenzwert', () => {
    const baselineEntries = activeEntries.filter((e) => e.source.layer === 'baseline');
    expect(baselineEntries.length).toBeGreaterThan(0);

    for (const entry of baselineEntries) {
      const preview = resolveEditorPreviewData(makeTile(entry.id), undefined, { enabled: true });
      const reference = resolveBaseline(entry, { mode: 'dashboard', period: null, pipeline: null });
      expect(preview.state).toBe(reference.state);
      if (preview.state === 'bereit' && reference.state === 'bereit') {
        expect(preview.value).toBe(reference.value);
        expect(preview.series).toEqual(reference.series);
      }
    }
  });

  it('liefert für alle aktiven Kombinations-Einträge den exakten Kombinationswert', () => {
    const comboEntries = activeEntries.filter((e) => e.source.layer === 'kombination');
    expect(comboEntries.length).toBeGreaterThan(0);

    for (const entry of comboEntries) {
      const preview = resolveEditorPreviewData(makeTile(entry.id), undefined, { enabled: true });
      const reference = resolveCombination(entry, {
        mode: 'dashboard',
        period: null,
        pipeline: null,
      });
      expect(preview.state).toBe(reference.state);
      if (preview.state === 'bereit' && reference.state === 'bereit') {
        expect(preview.value).toBe(reference.value);
      }
    }
  });

  it('verwendet keine Platzhalterwerte 1234 oder 3.2 für Einträge ohne Referenzwert', () => {
    const nonBaseline = activeEntries.filter(
      (e) => e.source.layer !== 'baseline' && e.source.layer !== 'kombination',
    );
    for (const entry of nonBaseline) {
      const preview = resolveEditorPreviewData(makeTile(entry.id), undefined, { enabled: true });
      if (preview.state === 'bereit') {
        expect(preview.value).not.toBe(1234);
        expect(preview.value).not.toBe(3.2);
      }
    }
  });
});
