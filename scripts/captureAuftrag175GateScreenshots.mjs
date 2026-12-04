#!/usr/bin/env node
/**
 * Auftrag 175: Executive Dashboard P1 (Mindestskalierung, Vorschauwerte, heller Modus, Typo-Skala, Leseansicht).
 * Messung und Screenshots auf der Editor-Vorschau (`dashboard-vorschau.html?bereich=editor_v2`).
 *
 * Aufruf:
 *   VITE_DASHBOARD_PREVIEW=true npx vite build --outDir <dir-vorher>
 *   node scripts/captureAuftrag175GateScreenshots.mjs vorher <dir-vorher>
 *   node scripts/captureAuftrag175GateScreenshots.mjs nachher <dir-nachher>
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'docs/screenshots/auftrag-175');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');
const PORT = 3177;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const PHASE = process.argv[2];
const DIST = process.argv[3];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 375, height: 812 },
];

if (!['vorher', 'nachher'].includes(PHASE) || !DIST) {
  throw new Error(
    'Aufruf: node scripts/captureAuftrag175GateScreenshots.mjs vorher|nachher <dist>',
  );
}

function startServer() {
  return spawn(
    'npx',
    [
      'vite',
      'preview',
      '--host',
      '127.0.0.1',
      '--port',
      String(PORT),
      '--strictPort',
      '--outDir',
      DIST,
    ],
    { cwd: ROOT, stdio: 'ignore' },
  );
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${BASE_URL}/dashboard-vorschau.html`);
      if (res.ok) return;
    } catch {
      /* wait */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Vorschau-Server startet nicht');
}

function measureInBrowser() {
  function parseColor(str) {
    if (!str || str === 'transparent') return [0, 0, 0, 0];
    const m = str.match(/rgba?\(([^)]+)\)/);
    if (!m) return [0, 0, 0, 0];
    const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
  }

  function blend(fg, bg) {
    const a = fg[3];
    if (a >= 0.999) return [fg[0], fg[1], fg[2], 1];
    return [
      fg[0] * a + bg[0] * (1 - a),
      fg[1] * a + bg[1] * (1 - a),
      fg[2] * a + bg[2] * (1 - a),
      1,
    ];
  }

  function luminance([r, g, b]) {
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function contrastRatio(c1, c2) {
    const l1 = luminance(c1);
    const l2 = luminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function getEffectiveBg(el) {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      chain.unshift(cur);
      cur = cur.parentElement;
    }
    const theme = document.documentElement.getAttribute('data-theme');
    let bg = theme === 'light' ? [248, 250, 252, 1] : [11, 17, 32, 1];
    for (const node of chain) {
      const cs = getComputedStyle(node);
      const parsed = parseColor(cs.backgroundColor);
      if (parsed[3] > 0) bg = blend(parsed, bg);
    }
    return bg;
  }

  const tiles = [...document.querySelectorAll('[data-testid^="canvas-tile-"]')];
  const scrolling = [];
  const protruding = [];
  let minScale = 1;
  let minFontPx = 999;
  let minFontTile = '';
  let minKpiPx = 999;

  for (const t of tiles) {
    const id = t.dataset.tileId;
    const rect = t.getBoundingClientRect();
    const candidates = [
      t.querySelector('[data-testid^="tile-body-"]'),
      t.querySelector('[data-testid="tile-fit-box"]'),
      t.querySelector('[data-testid="dashboard-tile"]'),
    ].filter(Boolean);

    for (const el of candidates) {
      const style = getComputedStyle(el);
      const scrollY = /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1;
      const scrollX = /(auto|scroll)/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1;
      if (scrollY || scrollX) {
        if (!scrolling.includes(id)) scrolling.push(id);
      }
    }

    const fitBox = t.querySelector('[data-testid="tile-fit-box"]');
    const scale = Number(fitBox?.dataset.fitScale ?? 1);
    minScale = Math.min(minScale, scale);

    const body = t.querySelector('[data-testid="tile-body"], [data-testid^="tile-body-"]');
    if (body) {
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const parent = node.parentElement;
        if (!parent || !parent.checkVisibility()) continue;
        if (parent.closest('details:not([open])') && !parent.closest('summary')) continue;
        const fs = parseFloat(getComputedStyle(parent).fontSize);
        const insideFit = Boolean(parent.closest('[data-testid="tile-fit-content"]'));
        const eff = insideFit ? fs * scale : fs;
        if (eff > 0 && eff < minFontPx) {
          minFontPx = eff;
          minFontTile = id;
        }
      }
      const kpiEl = body.querySelector('[data-testid="tile-primary-value"], [data-testid="tile-value"]');
      if (kpiEl && kpiEl.checkVisibility()) {
        const fs = parseFloat(getComputedStyle(kpiEl).fontSize);
        const insideFit = Boolean(kpiEl.closest('[data-testid="tile-fit-content"]'));
        const eff = insideFit ? fs * scale : fs;
        if (eff > 0 && eff < minKpiPx) minKpiPx = eff;
      }
    }

    const content = t.querySelector('[data-testid="tile-fit-content"]');
    if (content) {
      const cr = content.getBoundingClientRect();
      if (cr.right > rect.right + 2 || cr.bottom > rect.bottom + 2) {
        protruding.push(id);
      }
    }
  }

  // Contrast & tiny text across whole shell
  const root = document.querySelector('[data-testid="dashboard-editor-shell-v2"]') || document.body;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  let contrastFailures = 0;
  const contrastSample = [];
  let tinyTextCount = 0;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim()) continue;
    const el = node.parentElement;
    if (!el || !el.checkVisibility()) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    const fitBox = el.closest('[data-testid="tile-fit-box"]');
    const scale = fitBox && el.closest('[data-testid="tile-fit-content"]') ? Number(fitBox.dataset.fitScale ?? 1) : 1;
    const effFs = fs * scale;
    if (effFs < 10.95) tinyTextCount++;

    const isSvgText = el.namespaceURI === 'http://www.w3.org/2000/svg';
    const rawFg = isSvgText && cs.fill && cs.fill !== 'none' && !cs.fill.startsWith('url(') ? cs.fill : cs.color;
    const fg = parseColor(rawFg);
    const bg = getEffectiveBg(el);
    const blendedFg = blend(fg, bg);
    const ratio = contrastRatio(blendedFg, bg);
    const isLarge = effFs >= 24 || (effFs >= 18.66 && Number(cs.fontWeight) >= 700);
    const minReq = isLarge ? 3.0 : 4.5;
    if (ratio < minReq) {
      contrastFailures++;
      if (contrastSample.length < 5) {
        contrastSample.push({
          text: node.nodeValue.trim().slice(0, 30),
          ratio: Number(ratio.toFixed(2)),
          minReq,
        });
      }
    }
  }

  // Placeholder 1.234 / 3,2 count
  const bodyText = document.body.innerText;
  const placeholderMatches = bodyText.match(/\b1\.234\b|\b3,2\b/g) ?? [];

  // Header height
  const headerEl =
    document.querySelector('[data-testid="editor-topbar-v2"]') ||
    document.querySelector('[data-testid="dashboard-editor-shell-v2"] header');
  const headerRect = headerEl ? headerEl.getBoundingClientRect() : null;
  const headerHeightPx = headerRect ? Math.round(headerRect.height) : 0;
  const headerHeightPct = headerRect
    ? Number(((headerRect.height / window.innerHeight) * 100).toFixed(1))
    : 0;

  return {
    tiles: tiles.length,
    scrolling: scrolling.length,
    protruding: protruding.length,
    minScale: Number(minScale.toFixed(2)),
    minFontPx: minFontPx === 999 ? 0 : Number(minFontPx.toFixed(1)),
    minFontTile,
    minKpiPx: minKpiPx === 999 ? 0 : Number(minKpiPx.toFixed(1)),
    contrastFailures,
    contrastSample,
    tinyTextCount,
    placeholder1234Count: placeholderMatches.length,
    headerHeightPx,
    headerHeightPct,
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
}

async function capture() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const server = startServer();
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  const results = [];
  try {
    await waitForServer();
    const browser = await chromium.launch();
    for (const theme of ['dark', 'light']) {
      for (const vp of VIEWPORTS) {
        for (const mode of ['bearbeiten', 'vorschau']) {
          const page = await browser.newPage({ viewport: vp });
          page.on('dialog', (d) => void d.accept());
          await page.goto(`${BASE_URL}/dashboard-vorschau.html?bereich=editor_v2`, {
            waitUntil: 'networkidle',
          });
          await page.getByTestId('dashboard-editor-shell-v2').waitFor({ timeout: 15000 });
          if (theme === 'light') {
            await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
          }
          if (mode === 'vorschau') {
            await page.getByTestId('preview-mode-button').click();
          }
          await page.waitForTimeout(1000);
          const m = await page.evaluate(measureInBrowser);
          const file = path.join(OUT_DIR, `${PHASE}-${theme}-${vp.width}-${mode}.png`);
          await page.screenshot({ path: file, fullPage: true });
          const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
          const entry = { theme, width: vp.width, mode, ...m, hash };
          results.push(entry);
          console.log(`[175 ${PHASE}] ${theme} ${vp.width} ${mode}`, JSON.stringify(entry));
          await page.close();
        }
      }
    }
    // Also measure 390x844 header height specifically
    const p390 = await browser.newPage({ viewport: { width: 390, height: 844 } });
    p390.on('dialog', (d) => void d.accept());
    await p390.goto(`${BASE_URL}/dashboard-vorschau.html?bereich=editor_v2`, {
      waitUntil: 'networkidle',
    });
    await p390.getByTestId('dashboard-editor-shell-v2').waitFor({ timeout: 15000 });
    await p390.waitForTimeout(800);
    const m390 = await p390.evaluate(measureInBrowser);
    results.push({ theme: 'dark', width: 390, mode: 'bearbeiten-390', ...m390, hash: '' });
    console.log(`[175 ${PHASE}] 390x844 header`, m390.headerHeightPx, m390.headerHeightPct + '%');
    await p390.close();

    await browser.close();
  } finally {
    server.kill();
  }

  manifest[PHASE] = { at: new Date().toISOString(), results };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  if (PHASE === 'nachher') writeReadme(manifest);
}

function writeReadme(manifest) {
  const head =
    '| Theme | Breite | Modus | Kacheln | minScale | minFont | minKPI | Kontrastfehler | <11px | „1.234/3,2“ | Kopf (px/%) | Überlauf | SHA-256 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |';
  const lines = [
    '# Auftrag 175 – Screenshot- und Messnachweis (Executive Dashboard P1)',
    '',
    `Erzeugt mit \`node scripts/captureAuftrag175GateScreenshots.mjs vorher|nachher <dist>\` (vorher: ${manifest.vorher?.at ?? '–'}, nachher: ${manifest.nachher.at}) auf \`dashboard-vorschau.html?bereich=editor_v2\`.`,
    'Bilddateien und `manifest.json` liegen lokal (`.gitignore`); committet wird nur diese Matrix.',
    '',
  ];
  for (const phase of ['vorher', 'nachher']) {
    if (!manifest[phase]) continue;
    lines.push(`## ${phase === 'vorher' ? 'Vorher' : 'Nachher'}`, '', head);
    for (const r of manifest[phase].results) {
      lines.push(
        `| ${r.theme} | ${r.width} | ${r.mode} | ${r.tiles} | ${r.minScale} | ${r.minFontPx} px | ${r.minKpiPx} px | ${r.contrastFailures} | ${r.tinyTextCount} | ${r.placeholder1234Count} | ${r.headerHeightPx} px (${r.headerHeightPct}%) | ${r.docOverflow} px | \`${(r.hash || '–').slice(0, 12)}\` |`,
      );
    }
    lines.push('');
  }
  const differ = (manifest.vorher?.results ?? [])
    .filter((v) => v.hash)
    .every((v, i) => {
      const n = (manifest.nachher?.results ?? []).filter((x) => x.hash)[i];
      return n && v.hash !== n.hash;
    });
  lines.push(`SHA-256 vorher/nachher je Paar verschieden: ${differ ? 'ja' : 'nein'}.`, '');
  fs.writeFileSync(path.join(OUT_DIR, 'README.md'), lines.join('\n'));
  console.log('[175] README geschrieben.');
}

capture().catch((error) => {
  console.error(error);
  process.exit(1);
});
