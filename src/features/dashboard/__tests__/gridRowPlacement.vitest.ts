// Auftrag 174b (K6, K7): Rasterzeilen jenseits von 13 und Säulenachse ab 0.
// Tailwind 4: kein resolveConfig/safelist mehr – Konfiguration direkt prüfen und
// die Laufzeit-Klassen über die @source-inline-Direktive in global.css absichern.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- Tailwind-Konfiguration ist JavaScript ohne Typdeklaration.
import tailwindConfigJs from '../../../../tailwind.config.js';
import {
  getGridPlacementClasses,
  GRID_MAX_ROW_START,
  rowStartClass,
} from '../components/editor/grid/gridTailwindClasses';
import { niceSignedScale } from '../components/charts/depthGeometry';

const globalCss = readFileSync(
  fileURLToPath(new URL('../../../../src/styles/global.css', import.meta.url)),
  'utf8',
);
const gridRowStart = (
  tailwindConfigJs as { theme: { extend: { gridRowStart: Record<string, string> } } }
).theme.extend.gridRowStart;

describe('Rasterzeilen (K6)', () => {
  it('jede Startzeile bis zur Obergrenze hat eine Tailwind-Klasse', () => {
    for (let row = 1; row <= GRID_MAX_ROW_START; row++) {
      expect(rowStartClass(row)).toBe(`row-start-${row}`);
    }
    for (let row = 14; row <= GRID_MAX_ROW_START; row++) {
      expect(gridRowStart[String(row)]).toBe(String(row));
    }
  });

  it('die @source-inline-Direktive erzeugt die zur Laufzeit gebildeten Klassen', () => {
    expect(globalCss).toContain(`@source inline("row-start-{1..${GRID_MAX_ROW_START}}");`);
  });

  it('eine Kachel ab Zeile 14 behält ihre feste Startzeile', () => {
    expect(getGridPlacementClasses({ x: 0, y: 20, w: 6, h: 4 }, false)).toContain('row-start-21');
    expect(rowStartClass(0)).toBe('row-start-auto');
    expect(rowStartClass(GRID_MAX_ROW_START + 1)).toBe('row-start-auto');
  });
});

describe('Säulenachse (K7)', () => {
  it('beginnt bei positiven Werten bei 0', () => {
    const scale = niceSignedScale(0, 50_000);
    expect(scale.min).toBe(0);
    expect(scale.ticks[0]).toBe(0);
    expect(scale.max).toBeGreaterThanOrEqual(50_000);
  });
});
