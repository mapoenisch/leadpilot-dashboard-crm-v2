#!/usr/bin/env node
/**
 * Auftrag 182 / Welle 3: Typo-Guard gegen arbiträre Schriftgrößen `text-[Npx]`.
 *
 * Regel: Schriftgrößen kommen aus der benannten Skala (`--text-*` in
 * src/styles/global.css, Mapping in docs/dashboard/TYPO_SKALA.md), nie als
 * roher Pixelwert in Klassennamen. Bestandsschutz über
 * `scripts/typeScaleBaseline.json` (Datei → erlaubte Trefferzahl): Der Guard
 * schlägt nur bei NEUEN Treffern fehl, während die Migration in Batches läuft.
 *
 * Aufruf: npm run lint:type-scale [-- --update]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PATH = path.join(ROOT, 'scripts/typeScaleBaseline.json');

/** Prüfumfang: alle UI-Quellen. */
export const SCOPE_DIRS = ['src'];

/** Arbiträre Schriftgröße in Klassennamen, z. B. `text-[13px]` oder `md:text-[11.5px]`. */
export const TYPE_SCALE_PATTERN = /text-\[[0-9.]+px\]/g;

const SKIP_DIRS = new Set(['node_modules', '__tests__', 'dist']);
const SKIP_FILE = /(\.(ui\.)?vitest\.(ts|tsx)|\.test\.(ts|tsx)|\.spec\.(ts|tsx))$/;

/** Alle prüfbaren Dateien relativ zum Repo-Root. */
export function listFiles(root = ROOT) {
  const files = [];
  for (const dir of SCOPE_DIRS) {
    const abs = path.join(root, dir);
    if (fs.existsSync(abs)) files.push(...walk(abs));
  }
  return files
    .map((abs) => path.relative(root, abs).split(path.sep).join('/'))
    .sort();
}

function walk(absDir) {
  const out = [];
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const abs = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...walk(abs));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !SKIP_FILE.test(entry.name)) {
      out.push(abs);
    }
  }
  return out;
}

/** Treffer je Datei: { file → [{ line, value }] }. */
export function collectTypeScaleViolations(root = ROOT, files = listFiles(root)) {
  const result = {};
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const hits = [];
    text.split('\n').forEach((lineText, index) => {
      for (const match of lineText.matchAll(TYPE_SCALE_PATTERN)) {
        hits.push({ line: index + 1, value: match[0] });
      }
    });
    if (hits.length > 0) result[file] = hits;
  }
  return result;
}

/** Vergleich gegen die Baseline: nur Überschüsse sind neue Befunde. */
export function diffAgainstBaseline(current, baseline) {
  const findings = [];
  for (const [file, hits] of Object.entries(current)) {
    const allowed = baseline[file] ?? 0;
    if (hits.length > allowed) findings.push({ file, allowed, hits });
  }
  return findings.sort((a, b) => a.file.localeCompare(b.file));
}

export function loadBaseline(file = BASELINE_PATH) {
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8')).allow ?? {};
}

export function baselineFrom(current) {
  const allow = {};
  for (const file of Object.keys(current).sort()) allow[file] = current[file].length;
  return { note: 'Altbestand vor der Typo-Migration (Auftrag 182). Neue Treffer schlagen fehl.', allow };
}

export function formatFindings(findings) {
  const lines = [];
  for (const { file, allowed, hits } of findings) {
    lines.push(`${file}: ${hits.length} Treffer (Baseline ${allowed})`);
    for (const hit of hits.slice(allowed)) lines.push(`  ${file}:${hit.line}  ${hit.value}`);
  }
  return lines.join('\n');
}

function main() {
  const update = process.argv.includes('--update');
  const current = collectTypeScaleViolations();
  const total = Object.values(current).reduce((sum, hits) => sum + hits.length, 0);

  if (update) {
    fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(baselineFrom(current), null, 2)}\n`);
    console.log(`Baseline aktualisiert: ${total} Treffer in ${Object.keys(current).length} Dateien.`);
    return 0;
  }

  const findings = diffAgainstBaseline(current, loadBaseline());
  if (findings.length === 0) {
    console.log(
      `lint:type-scale ok — keine neuen text-[Npx]-Treffer (Altbestand ${total} in ${Object.keys(current).length} Dateien).`,
    );
    return 0;
  }

  console.error(
    `lint:type-scale: ${findings.length} Datei(en) mit neuen arbiträren Schriftgrößen. Skala-Slot aus docs/dashboard/TYPO_SKALA.md verwenden:\n`,
  );
  console.error(formatFindings(findings));
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
