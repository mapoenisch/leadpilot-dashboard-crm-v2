// Executive Dashboard V2 (Auftrag 175 / P17a):
// Zeilenweiser LCS-Diff für die seitenweise Darstellung (links/rechts) von JSON und YAML.

import type { DashboardConfigV2 } from './dashboardConfigV2';
import { projectDashboardForDiff } from './yamlEmitter';

const TOP_LEVEL_KEY_ORDER = [
  'version',
  'title',
  'globalTimeframe',
  'globalPipeline',
  'tiles',
  'sections',
  'variables',
] as const;

/** Gibt eine validierte Dashboard-Konfiguration deterministisch mit fester Schlüsselreihenfolge als JSON aus. */
export function emitDashboardConfigJson(config: DashboardConfigV2): string {
  const projected = projectDashboardForDiff(config);
  const normalize = (val: unknown): unknown => {
    if (Array.isArray(val)) return val.map(normalize);
    if (val && typeof val === 'object') {
      const rec = val as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(rec).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
        if (rec[k] !== undefined) out[k] = normalize(rec[k]);
      }
      return out;
    }
    return val;
  };
  const ordered: Record<string, unknown> = {};
  for (const key of TOP_LEVEL_KEY_ORDER) {
    if (key in projected && projected[key] !== undefined) {
      ordered[key] = normalize(projected[key]);
    }
  }
  return `${JSON.stringify(ordered, null, 2)}\n`;
}

export interface SideBySideDiffRow {
  kind: 'equal' | 'changed' | 'added' | 'removed';
  leftLineNumber: number | null;
  leftText: string;
  rightLineNumber: number | null;
  rightText: string;
}

type Op =
  | { type: 'equal'; leftIdx: number; rightIdx: number }
  | { type: 'remove'; leftIdx: number }
  | { type: 'add'; rightIdx: number };

function dpAt(dp: Int32Array[], r: number, c: number): number {
  return dp[r]?.[c] ?? 0;
}

/** Berechnet einen zeilenweisen Links/Rechts-Diff für zwei Textblöcke. */
export function computeSideBySideLineDiff(
  leftText: string,
  rightText: string,
): SideBySideDiffRow[] {
  const leftLines = leftText.endsWith('\n')
    ? leftText.slice(0, -1).split('\n')
    : leftText.split('\n');
  const rightLines = rightText.endsWith('\n')
    ? rightText.slice(0, -1).split('\n')
    : rightText.split('\n');

  const n = leftLines.length;
  const m = rightLines.length;

  // Für sehr große Configs (> 1200 Zeilen) fallback auf lineares Pairing, um Speicher zu schonen
  if (n * m > 1_440_000) {
    const maxLen = Math.max(n, m);
    const rows: SideBySideDiffRow[] = [];
    for (let i = 0; i < maxLen; i++) {
      const lLine = leftLines[i];
      const rLine = rightLines[i];
      if (lLine !== undefined && rLine !== undefined) {
        rows.push({
          kind: lLine === rLine ? 'equal' : 'changed',
          leftLineNumber: i + 1,
          leftText: lLine,
          rightLineNumber: i + 1,
          rightText: rLine,
        });
      } else if (lLine !== undefined) {
        rows.push({
          kind: 'removed',
          leftLineNumber: i + 1,
          leftText: lLine,
          rightLineNumber: null,
          rightText: '',
        });
      } else if (rLine !== undefined) {
        rows.push({
          kind: 'added',
          leftLineNumber: null,
          leftText: '',
          rightLineNumber: i + 1,
          rightText: rLine,
        });
      }
    }
    return rows;
  }

  // LCS-DP-Tabelle
  const dp: Int32Array[] = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    const row = dp[i];
    if (!row) continue;
    for (let j = m - 1; j >= 0; j--) {
      if (leftLines[i] === rightLines[j]) {
        row[j] = dpAt(dp, i + 1, j + 1) + 1;
      } else {
        const down = dpAt(dp, i + 1, j);
        const right = dpAt(dp, i, j + 1);
        row[j] = down >= right ? down : right;
      }
    }
  }

  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (leftLines[i] === rightLines[j]) {
      ops.push({ type: 'equal', leftIdx: i, rightIdx: j });
      i++;
      j++;
    } else if (dpAt(dp, i + 1, j) >= dpAt(dp, i, j + 1)) {
      ops.push({ type: 'remove', leftIdx: i });
      i++;
    } else {
      ops.push({ type: 'add', rightIdx: j });
      j++;
    }
  }
  while (i < n) {
    ops.push({ type: 'remove', leftIdx: i++ });
  }
  while (j < m) {
    ops.push({ type: 'add', rightIdx: j++ });
  }

  // Benachbarte remove/add-Blöcke paarweise nebeneinander darstellen
  const rows: SideBySideDiffRow[] = [];
  let idx = 0;
  while (idx < ops.length) {
    const op = ops[idx];
    if (!op) break;
    if (op.type === 'equal') {
      rows.push({
        kind: 'equal',
        leftLineNumber: op.leftIdx + 1,
        leftText: leftLines[op.leftIdx] ?? '',
        rightLineNumber: op.rightIdx + 1,
        rightText: rightLines[op.rightIdx] ?? '',
      });
      idx++;
      continue;
    }

    const removes: number[] = [];
    const adds: number[] = [];
    while (idx < ops.length) {
      const cur = ops[idx];
      if (!cur || cur.type === 'equal') break;
      if (cur.type === 'remove') removes.push(cur.leftIdx);
      else adds.push(cur.rightIdx);
      idx++;
    }

    const pairCount = Math.max(removes.length, adds.length);
    for (let k = 0; k < pairCount; k++) {
      const leftIdx = removes[k];
      const rightIdx = adds[k];
      const hasL = leftIdx !== undefined;
      const hasR = rightIdx !== undefined;
      rows.push({
        kind: hasL && hasR ? 'changed' : hasL ? 'removed' : 'added',
        leftLineNumber: hasL ? leftIdx + 1 : null,
        leftText: hasL ? (leftLines[leftIdx] ?? '') : '',
        rightLineNumber: hasR ? rightIdx + 1 : null,
        rightText: hasR ? (rightLines[rightIdx] ?? '') : '',
      });
    }
  }

  return rows;
}
