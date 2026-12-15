// Auftrag 182: Typo-Guard gegen arbiträre text-[Npx]-Größen.
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  baselineFrom,
  collectTypeScaleViolations,
  diffAgainstBaseline,
  formatFindings,
  listFiles,
} from '../checkTypeScale.mjs';

const tmpDirs: string[] = [];

function fixture(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'type-scale-'));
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

describe('checkTypeScale', () => {
  it('findet text-[Npx] nur in Quellen, nicht in Tests', () => {
    const root = fixture({
      'src/features/a/View.tsx': '<p className="text-[13px] md:text-[11.5px] text-body" />\n',
      'src/domain/x.ts': 'export const c = "text-[10px]";\n',
      'src/features/a/__tests__/View.ui.vitest.tsx': 'text-[9px]\n',
      'src/features/a/View.vitest.ts': 'text-[9px]\n',
    });

    expect(listFiles(root)).toEqual(['src/domain/x.ts', 'src/features/a/View.tsx']);
    const violations = collectTypeScaleViolations(root, listFiles(root));
    expect(violations['src/features/a/View.tsx']).toEqual([
      { line: 1, value: 'text-[13px]' },
      { line: 1, value: 'text-[11.5px]' },
    ]);
    expect(violations['src/domain/x.ts']).toHaveLength(1);
  });

  it('meldet nur Überschüsse gegenüber der Baseline', () => {
    const baseline = baselineFrom({
      'src/a.ts': [{ line: 1, value: 'text-[11px]' }],
      'src/b.ts': [{ line: 2, value: 'text-[12px]' }],
    }).allow;
    expect(baseline).toEqual({ 'src/a.ts': 1, 'src/b.ts': 1 });

    const findings = diffAgainstBaseline(
      {
        'src/a.ts': [{ line: 1, value: 'text-[11px]' }],
        'src/b.ts': [
          { line: 2, value: 'text-[12px]' },
          { line: 7, value: 'text-[14px]' },
        ],
        'src/c.ts': [{ line: 4, value: 'text-[18px]' }],
      },
      baseline,
    );

    expect(findings.map((f) => f.file)).toEqual(['src/b.ts', 'src/c.ts']);
    expect(formatFindings(findings)).toContain('src/b.ts:7  text-[14px]');
    expect(formatFindings(findings)).toContain('src/c.ts:4  text-[18px]');
  });
});
