// Auftrag 182b: Farb-Guard gegen rohe Hex-Literale im App-Code.
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  baselineFrom,
  collectRawColorViolations,
  diffAgainstBaseline,
  findColors,
  formatFindings,
  listFiles,
  stripComments,
} from '../checkRawColors.mjs';

const tmpDirs: string[] = [];

function fixture(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'raw-colors-'));
  tmpDirs.push(root);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  return root;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('checkRawColors', () => {
  it('findet Hex-Farben nur in Quellen, nicht in Tests und nicht in global.css', () => {
    const root = fixture({
      'src/features/a/View.tsx': '<p style={{ color: "#ff9900" }} className="bg-[#334155]" />\n',
      'src/styles/global.css': ':root { --chart-cat-1: #00d9c6; }\n',
      'src/features/a/__tests__/View.ui.vitest.tsx': 'color: #123456\n',
      'src/features/a/View.vitest.ts': 'color: #123456\n',
    });

    expect(listFiles(root)).toEqual(['src/features/a/View.tsx']);
    const violations = collectRawColorViolations(root, listFiles(root));
    expect(violations['src/features/a/View.tsx']).toEqual([
      { line: 1, value: '#ff9900' },
      { line: 1, value: '#334155' },
    ]);
  });

  it('unterscheidet Farb-Literale von PR- und Ticket-Nummern', () => {
    expect(findColors('// Codex-Befund PR #223 Runde 2')).toEqual([]);
    expect(findColors('placeholder="z. B. Ticket #123 angelegt"')).toEqual([]);
    expect(findColors('color: #fff; border-color: #000;')).toEqual(['#fff']);
    expect(findColors('fill="#FF9900"')).toEqual(['#FF9900']);
  });

  it('ignoriert Kommentare, auch Blockkommentare über mehrere Zeilen', () => {
    const source = [
      '/* Fehlerrot (#ff5a5f) erreicht nur 4,46:1',
      '   auf dunkler Fläche. */',
      'const color = "#ff5a5f"; // bewusst roh',
    ].join('\n');
    const stripped = stripComments(source, 'src/a.ts');
    // Nur das Code-Literal bleibt übrig, der Block- und der Zeilenkommentar sind entfernt.
    expect(stripped.match(/#ff5a5f/g)).toHaveLength(1);
    expect(stripped).not.toContain('auf dunkler Fläche');
    expect(stripped).not.toContain('bewusst roh');
    const css = '/* mask: #000 */\n.a { color: red; }';
    expect(stripComments(css, 'src/a.css')).not.toContain('#000');
  });

  it('meldet nur Überschüsse gegenüber der Baseline', () => {
    const baseline = baselineFrom({
      'src/a.ts': [{ line: 1, value: '#111111' }],
      'src/b.ts': [{ line: 2, value: '#222222' }],
    }).allow;
    expect(baseline).toEqual({ 'src/a.ts': 1, 'src/b.ts': 1 });

    const findings = diffAgainstBaseline(
      {
        'src/a.ts': [{ line: 1, value: '#111111' }],
        'src/b.ts': [
          { line: 2, value: '#222222' },
          { line: 7, value: '#333333' },
        ],
        'src/c.ts': [{ line: 4, value: '#444444' }],
      },
      baseline,
    );

    expect(findings.map((f) => f.file)).toEqual(['src/b.ts', 'src/c.ts']);
    expect(formatFindings(findings)).toContain('src/b.ts:7  #333333');
    expect(formatFindings(findings)).toContain('src/c.ts:4  #444444');
  });
});
