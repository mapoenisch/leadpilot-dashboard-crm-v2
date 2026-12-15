#!/usr/bin/env node
/**
 * Auftrag 182b / Welle 3: Farb-Guard gegen rohe Hex-Literale im App-Code.
 *
 * Regel: Farben kommen aus Tokens (`--color-*`, `--chart-*`, `--print-*` in
 * src/styles/global.css) oder aus chartTheme.ts, nie als rohes `#hex`.
 * Ausgenommen sind global.css selbst, Testdateien und der eingefrorene
 * Bestand aus `scripts/rawColorsBaseline.json` (Datei → erlaubte Trefferzahl,
 * aktuell nur Schutzbereich-Dateien).
 *
 * Kein Treffer sind Textstellen wie „PR #212“ oder „Ticket #123“: Der Guard
 * prüft nur Farb-Literale (6/8-stellige Hex oder 3/4-stellige mit Buchstaben).
 *
 * Aufruf: npm run lint:raw-colors [-- --update]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PATH = path.join(ROOT, 'scripts/rawColorsBaseline.json');

/** Prüfumfang: alle UI-Quellen. */
export const SCOPE_DIRS = ['src'];

/** Token-Definitionen sind der einzige erlaubte Ort für Rohfarben. */
export const ALLOWED_FILES = new Set(['src/styles/global.css']);

/** Farb-Literale: 6/8-stellig immer; 3/4-stellig nur mit Hex-Buchstabe (nicht `#123`). */
const HEX_LONG = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b/g;
const HEX_SHORT = /#(?:[0-9a-fA-F]{3,4})\b(?![0-9a-zA-Z])/g;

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
    .filter((file) => !ALLOWED_FILES.has(file))
    .sort();
}

function walk(absDir) {
  const out = [];
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const abs = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...walk(abs));
    } else if (/\.(ts|tsx|css)$/.test(entry.name) && !SKIP_FILE.test(entry.name)) {
      out.push(abs);
    }
  }
  return out;
}

/** Kommentare entfernen, damit Dokumentation („PR #212“, „#ff5a5f erreicht …“) nicht zählt. */
export function stripComments(text, file) {
  if (file.endsWith('.css')) return text.replace(/\/\*[\s\S]*?\*\//g, '');
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
}

/** Hex-Farben einer (kommentarfreien) Zeile. */
export function findColors(line) {
  const hits = [];
  for (const match of line.matchAll(HEX_LONG)) hits.push(match[0]);
  for (const match of line.matchAll(HEX_SHORT)) {
    if (/[a-fA-F]/.test(match[0])) hits.push(match[0]);
  }
  return hits;
}

/** Treffer je Datei: { file → [{ line, value }] }. */
export function collectRawColorViolations(root = ROOT, files = listFiles(root)) {
  const result = {};
  for (const file of files) {
    const text = stripComments(fs.readFileSync(path.join(root, file), 'utf8'), file);
    const hits = [];
    text.split('\n').forEach((lineText, index) => {
      for (const value of findColors(lineText)) hits.push({ line: index + 1, value });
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
  return {
    note: 'Altbestand (Auftrag 182b): nur Schutzbereich-Dateien. Neue Rohfarben schlagen fehl.',
    allow,
  };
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
  const current = collectRawColorViolations();
  const total = Object.values(current).reduce((sum, hits) => sum + hits.length, 0);

  if (update) {
    fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(baselineFrom(current), null, 2)}\n`);
    console.log(`Baseline aktualisiert: ${total} Treffer in ${Object.keys(current).length} Dateien.`);
    return 0;
  }

  const findings = diffAgainstBaseline(current, loadBaseline());
  if (findings.length === 0) {
    console.log(
      `lint:raw-colors ok — keine neuen Hex-Literale (Altbestand ${total} in ${Object.keys(current).length} Dateien).`,
    );
    return 0;
  }

  console.error(
    `lint:raw-colors: ${findings.length} Datei(en) mit neuen rohen Hex-Farben. Token aus src/styles/global.css oder chartTheme.ts verwenden:\n`,
  );
  console.error(formatFindings(findings));
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
