import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function runCli(args: string[]): { status: number; stdout: string; stderr: string } {
  const scriptPath = path.resolve(process.cwd(), 'scripts/validateDashboardExport.ts');
  try {
    const stdout = execFileSync('npx', ['tsx', scriptPath, ...args], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, stdout, stderr: '' };
  } catch (err: unknown) {
    const e = err as { status?: number; stdout?: string; stderr?: string };
    return {
      status: e.status ?? 1,
      stdout: e.stdout ?? '',
      stderr: e.stderr ?? '',
    };
  }
}

describe('validateDashboardExport CLI (Auftrag 175)', () => {
  it('Rot-Nachweis T1: meldet falsche Exportformat-Version mit Exit-Code 1', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-val-'));
    const file = path.join(tmpDir, 'wrong-version.json');
    fs.writeFileSync(
      file,
      JSON.stringify({
        format: 'leadpilot-dashboard',
        formatVersion: 99,
        exportedAt: '2026-12-03T10:00:00Z',
        sourceRevision: 1,
        dashboard: { version: 2, title: 'Test', globalTimeframe: 'letzte_30_tage', tiles: [] },
      }),
      'utf-8',
    );

    const res = runCli([file]);
    fs.rmSync(tmpDir, { recursive: true, force: true });

    expect(res.status).toBe(1);
    expect(res.stdout + res.stderr).toMatch(/Formatversion|ungültig/i);
  });

  it('akzeptiert gültige Export-Datei mit Exit-Code 0 und Ausgabe "gültig"', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-val-'));
    const file = path.join(tmpDir, 'valid.json');
    fs.writeFileSync(
      file,
      JSON.stringify({
        format: 'leadpilot-dashboard',
        formatVersion: 1,
        exportedAt: '2026-12-03T10:00:00Z',
        sourceRevision: 1,
        dashboard: {
          version: 2,
          title: 'Gültiges Dashboard',
          globalTimeframe: 'letzte_30_tage',
          tiles: [
            {
              id: 't_1',
              catalogId: 'baseline.arr',
              title: 'ARR',
              presentation: 'zahl',
              layouts: { desktop: { x: 0, y: 0, w: 3, h: 3 } },
            },
          ],
        },
      }),
      'utf-8',
    );

    const res = runCli([file]);
    fs.rmSync(tmpDir, { recursive: true, force: true });

    expect(res.status).toBe(0);
    expect(res.stdout).toContain('gültig');
  });

  it('weist beschädigte JSON-Datei und ungültige Transformationen mit Exit-Code 1 ab', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-val-'));
    const broken = path.join(tmpDir, 'broken.json');
    const badTransform = path.join(tmpDir, 'bad-transform.json');

    fs.writeFileSync(broken, '{ kein json', 'utf-8');
    fs.writeFileSync(
      badTransform,
      JSON.stringify({
        format: 'leadpilot-dashboard',
        formatVersion: 1,
        exportedAt: '2026-12-03T10:00:00Z',
        sourceRevision: 1,
        dashboard: {
          version: 2,
          title: 'Fehlerhafte Transformation',
          globalTimeframe: 'letzte_30_tage',
          tiles: [
            {
              id: 't_1',
              catalogId: 'baseline.arr',
              title: 'ARR',
              presentation: 'zahl',
              layouts: { desktop: { x: 0, y: 0, w: 3, h: 3 } },
              query: {
                transformations: [{ art: 'gleitender_durchschnitt', fenster: 99 }],
              },
            },
          ],
        },
      }),
      'utf-8',
    );

    const resBroken = runCli([broken]);
    const resBadT = runCli([badTransform]);
    fs.rmSync(tmpDir, { recursive: true, force: true });

    expect(resBroken.status).toBe(1);
    expect(resBadT.status).toBe(1);
    expect(resBadT.stdout + resBadT.stderr).toContain('tiles[0].query.transformations');
  });

  it('weist Nicht-Array bei query.transformations (z. B. Objekt) mit Exit-Code 1 ab', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-val-'));
    const badObj = path.join(tmpDir, 'bad-transform-obj.json');

    fs.writeFileSync(
      badObj,
      JSON.stringify({
        format: 'leadpilot-dashboard',
        formatVersion: 1,
        exportedAt: '2026-12-03T10:00:00Z',
        sourceRevision: 1,
        dashboard: {
          version: 2,
          title: 'Objekt statt Array',
          globalTimeframe: 'letzte_30_tage',
          tiles: [
            {
              id: 't_1',
              catalogId: 'baseline.arr',
              title: 'ARR',
              presentation: 'zahl',
              layouts: { desktop: { x: 0, y: 0, w: 3, h: 3 } },
              query: {
                transformations: { art: 'not-allowed' },
              },
            },
          ],
        },
      }),
      'utf-8',
    );

    const res = runCli([badObj]);
    fs.rmSync(tmpDir, { recursive: true, force: true });

    expect(res.status).toBe(1);
    expect(res.stdout + res.stderr).toContain('tiles[0].query.transformations');
  });
});
