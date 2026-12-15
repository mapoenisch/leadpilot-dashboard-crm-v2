#!/usr/bin/env node
/**
 * Auftrag 182b: Chart-Paletten & letzte Rohfarben – Screenshot-Gate.
 *
 * Fährt die von der Migration betroffenen Views in der Matrix
 * 1440 × 900 / 768 × 1024 / 375 × 812, je dunkel und hell, misst horizontalen
 * Überlauf (0 px Pflicht) und SHA-256-Hashes.
 *
 * Aufruf:
 *   node scripts/captureAuftrag182bGateScreenshots.mjs --root=<dir> --label=vorher
 *   node scripts/captureAuftrag182bGateScreenshots.mjs --label=nachher
 *
 * `--root` erlaubt es, den Lauf gegen einen Basis-Worktree zu fahren (Vorher-Bild).
 * Der Nachher-Lauf vergleicht je Zeile gegen vorher.json und schreibt die
 * Ergebnis-Matrix nach docs/screenshots/auftrag-182b/README.md
 * (Bilddateien bleiben lokal, .gitignore).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const ROOT = path.resolve(arg('root', REPO));
const LABEL = arg('label', 'nachher');
const OUT_DIR = path.join(REPO, 'docs/screenshots/auftrag-182b');
const PORT = 3182;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const VIEWPORTS = [
  { width: 1440, height: 900, name: '1440' },
  { width: 768, height: 1024, name: '768' },
  { width: 375, height: 812, name: '375' },
];

const THEMES = ['dunkel', 'hell'];

/**
 * Lokal renderbare Einstiege. Die geschützten App-Views brauchen eine echte
 * Supabase-Organisationssitzung (G45), die in dieser Umgebung nicht läuft –
 * ihre Sichtprüfung erfolgt über die Linux-Visual-Baselines (update-visual-baselines.yml).
 */
const SCENARIOS = [
  { id: 'login', title: 'Login', path: '/login' },
  { id: 'vorschau-galerie', title: 'Dashboard-Vorschau: Kachelgalerie', path: '/dashboard-vorschau.html' },
  {
    id: 'vorschau-editor',
    title: 'Dashboard-Vorschau: Editor (Vergleich, Heatmap)',
    path: '/dashboard-vorschau.html?bereich=editor_v2&vergleich=1',
  },
];

let serverProcess = null;

async function startServer() {
  console.log(`[Harness 182b] Starte Vite-Preview für ${ROOT} auf Port ${PORT}...`);
  return new Promise((resolve, reject) => {
    serverProcess = spawn(
      'npx',
      ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'],
      { cwd: ROOT, stdio: 'inherit' },
    );
    serverProcess.on('error', reject);
    const check = async () => {
      for (let i = 0; i < 40; i++) {
        try {
          const res = await fetch(`${BASE_URL}/`);
          if (res.ok) {
            console.log(`[Harness 182b] Server läuft auf ${BASE_URL}`);
            return resolve();
          }
        } catch {
          /* warten */
        }
        await new Promise((r) => setTimeout(r, 500));
      }
      reject(new Error(`Server auf ${BASE_URL} nicht rechtzeitig erreichbar.`));
    };
    void check();
  });
}

function stopServer() {
  if (serverProcess) {
    console.log('[Harness 182b] Beende Preview-Server...');
    serverProcess.kill('SIGTERM');
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await startServer();

  const records = [];
  try {
    const browser = await chromium.launch();
    for (const sc of SCENARIOS) {
      console.log(`\n[Szenario] ${sc.title} (${sc.id})`);
      for (const vp of VIEWPORTS) {
        for (const theme of THEMES) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            reducedMotion: 'reduce',
          });
          const page = await context.newPage();
          await page.goto(`${BASE_URL}${sc.path}`, { waitUntil: 'networkidle' });
          await page.evaluate((th) => {
            const target = th === 'hell' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', target);
            if (target === 'light') {
              document.documentElement.classList.remove('dark');
              document.documentElement.classList.add('light');
            } else {
              document.documentElement.classList.remove('light');
              document.documentElement.classList.add('dark');
            }
          }, theme);
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(400);

          const overflowPx = await page.evaluate(() => {
            const docEl = document.documentElement;
            const bodyEl = document.body;
            const scrollWidth = Math.max(docEl.scrollWidth, bodyEl.scrollWidth);
            const clientWidth = Math.min(docEl.clientWidth, bodyEl.clientWidth);
            return Math.max(0, scrollWidth - clientWidth);
          });
          if (overflowPx > 0) {
            throw new Error(
              `[Screenshot-Gate 182b] Horizontaler Überlauf (${overflowPx} px) in "${sc.id}" (${vp.name}/${theme}).`,
            );
          }

          const filename = `${LABEL}-${sc.id}-${vp.name}-${theme}.png`;
          const filepath = path.join(OUT_DIR, filename);
          await page.screenshot({ path: filepath, fullPage: false });
          const hash = crypto
            .createHash('sha256')
            .update(fs.readFileSync(filepath))
            .digest('hex');

          records.push({
            scenarioId: sc.id,
            scenarioTitle: sc.title,
            viewport: vp.name,
            theme,
            overflowPx,
            hash,
            filename,
          });
          console.log(`  ✓ ${filename}: overflow=${overflowPx}px, hash=${hash.slice(0, 12)}...`);
          await context.close();
        }
      }
    }
    await browser.close();

    fs.writeFileSync(
      path.join(OUT_DIR, `${LABEL}.json`),
      `${JSON.stringify(records, null, 2)}\n`,
    );

    const beforePath = path.join(OUT_DIR, 'vorher.json');
    const before = fs.existsSync(beforePath)
      ? new Map(
          JSON.parse(fs.readFileSync(beforePath, 'utf8')).map((r) => [
            `${r.scenarioId}-${r.viewport}-${r.theme}`,
            r.hash,
          ]),
        )
      : null;
    const after = new Map(
      records.map((r) => [`${r.scenarioId}-${r.viewport}-${r.theme}`, r.hash]),
    );

    const rows = records.map((r) => {
      const key = `${r.scenarioId}-${r.viewport}-${r.theme}`;
      const prev = before?.get(key);
      const status = !before ? '–' : prev === r.hash ? 'gleich' : 'anders';
      return `| ${r.scenarioTitle} | ${r.viewport} | ${r.theme} | ${r.overflowPx} px | \`${prev ? prev.slice(0, 12) : '–'}\` | \`${r.hash.slice(0, 12)}\` | ${status} |`;
    });

    const darkRows = records.filter((r) => r.theme === 'dunkel');
    const lightRows = records.filter((r) => r.theme === 'hell');
    const count = (rowsIn, key) => {
      const hits = rowsIn.filter((r) => before && before.get(`${r.scenarioId}-${r.viewport}-${r.theme}`) === r.hash);
      return hits.length;
    };

    const markdown = `# Abnahme-Screenshots Auftrag 182b (Chart-Paletten & Rohfarben)

**Auftrag:** 182b – Welle 3, Teil b: Chart-Paletten & letzte Rohfarben
**Vorher-Stand:** \`cdfe8ad0\` (Basis dieses Branches) · **Nachher-Stand:** aktueller Branch-Head
**Viewports:** 1440 × 900 (Desktop), 768 × 1024 (Tablet), 375 × 812 (Mobil)
**Farbschemata:** Dunkel (Standard) und Hell
**Horizontales Überlauf-Kriterium:** 0 px Pflicht auf allen Viewports
**Erwartung:** Dunkle Hashes bleiben gleich (Palette = bisherige Dark-Werte, reine Indirektion über Tokens); helle Hashes dürfen sich unterscheiden (abgedunkelte Light-Ableitungen). Abweichungen in Dunkel wären ein unbeabsichtigter Sichtwechsel.

## Szenarien

${SCENARIOS.map((s, i) => `${i + 1}. **${s.title}** – \`${s.path}\``).join('\n')}

## Nachweismatrix (Hash gekürzt auf 12 Zeichen)

| Szenario | Viewport | Thema | Überlauf | Vorher | Nachher | Status |
|---|---|---|---|---|---|---|
${rows.join('\n')}

## Zusammenfassung
- Gesamt-Screenshots: ${records.length} (${SCENARIOS.length} Szenarien × 3 Viewports × 2 Farbschemata) je Lauf
- Horizontaler Überlauf: **${Math.max(0, ...records.map((r) => r.overflowPx))} px** über alle Durchläufe (Kriterium 0 px: ${records.every((r) => r.overflowPx === 0) ? 'eingehalten' : 'verletzt'})
- Hash-Vergleich Vorher/Nachher: ${before ? `dunkel ${count(darkRows)}/${darkRows.length} unverändert, hell ${count(lightRows)}/${lightRows.length} unverändert` : 'kein Vorher-Lauf vorhanden – erst `--label=vorher` im Basis-Worktree fahren'}
`;

    if (before) {
      fs.writeFileSync(path.join(OUT_DIR, 'README.md'), markdown, 'utf8');
      console.log(`\n[Harness 182b] README geschrieben nach ${path.join(OUT_DIR, 'README.md')}`);
    } else {
      console.log(`\n[Harness 182b] Vorher-Lauf gespeichert (${LABEL}.json).`);
    }
  } finally {
    stopServer();
  }
}

main().catch((err) => {
  stopServer();
  console.error(err);
  process.exit(1);
});
