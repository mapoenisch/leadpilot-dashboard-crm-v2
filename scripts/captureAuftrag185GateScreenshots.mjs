#!/usr/bin/env node
/**
 * Auftrag 185 (Welle 6: Terminologie, Glossar & Polish): Screenshot- & Axe-Gate.
 *
 * Erfasst Vorher- vs. Nachher-Screenshots auf 1440 / 768 / 375 px in Dunkel & Hell
 * ueber authentifizierte Layout-Szenarien (inkl. Sidebar-Drawer < 1024 px und
 * geoeffneter Command Palette im Nachher-Stand), prueft horizontalen Ueberlauf (0 px)
 * sowie WCAG-A/AA-Konformitaet via @axe-core/playwright.
 *
 * PNGs bleiben lokal unversioniert (.gitignore); nur docs/screenshots/auftrag-185/README.md
 * wird ins Repository uebernommen. Temporaere JSON-Manifeste liegen in os.tmpdir().
 */
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(REPO_ROOT, 'docs/screenshots/auftrag-185');

function parseArg(prefix, fallback) {
  const match = process.argv.find((arg) => arg.startsWith(`${prefix}=`));
  return match ? match.slice(prefix.length + 1) : fallback;
}

const LABEL = parseArg('--label', 'nachher');
const CONTINUE_ON_ERROR = process.argv.includes('--continue-on-error');
const TARGET_ROOT = path.resolve(parseArg('--root-dir', REPO_ROOT));
const DEFAULT_BEFORE_JSON = path.join(os.tmpdir(), 'auftrag-185-vorher.json');
const BEFORE_JSON = parseArg('--before-json', DEFAULT_BEFORE_JSON);
const OUT_JSON = parseArg('--out-json', path.join(os.tmpdir(), `auftrag-185-${LABEL}.json`));

const EMAIL = 'admin-a@e2e.local';
const PASSWORD = 'mock-passwort';

const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '375', width: 375, height: 812 },
];
const THEMES = ['dunkel', 'hell'];

const b64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 4184;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHttp(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server faehrt noch hoch.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timeout beim Warten auf Dev-Server: ${url}`);
}

async function startViteServer(targetRoot, port) {
  const viteBin = path.join(REPO_ROOT, 'node_modules/.bin/vite');
  const child = spawn(viteBin, ['--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: targetRoot,
    env: {
      ...process.env,
      VITE_SUPABASE_URL: 'http://supabase.mock',
      VITE_SUPABASE_ANON_KEY: 'mock-anon-key',
      VITE_DASHBOARD_PREVIEW: 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let logs = '';
  child.stdout.on('data', (chunk) => {
    logs += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    logs += chunk.toString();
  });

  const stop = () => {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  };

  try {
    await waitForHttp(`http://127.0.0.1:${port}/login`);
  } catch (err) {
    stop();
    throw new Error(`${err instanceof Error ? err.message : String(err)}\nVite Logs:\n${logs}`);
  }

  return stop;
}

async function mockSupabase(context) {
  const now = Math.floor(Date.now() / 1000);
  const user = {
    id: '00000000-0000-4000-8000-000000000068',
    aud: 'authenticated',
    role: 'authenticated',
    email: EMAIL,
    app_metadata: { provider: 'email' },
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  const token = `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({
    sub: user.id,
    email: EMAIL,
    role: 'authenticated',
    aud: 'authenticated',
    exp: now + 3600,
    iat: now,
  })}.mock`;

  const json = (route, body, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(body),
    });

  await context.route('http://supabase.mock/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
          'access-control-allow-methods': '*',
        },
      });
    }
    if (url.pathname.startsWith('/auth/v1/token')) {
      return json(route, {
        access_token: token,
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: now + 3600,
        refresh_token: 'mock-refresh',
        user,
      });
    }
    if (url.pathname.startsWith('/auth/v1/user')) return json(route, user);
    if (url.pathname.startsWith('/auth/v1/logout')) return route.fulfill({ status: 204 });
    if (url.pathname.startsWith('/rest/v1/organization_members')) {
      return json(route, {
        organization_id: '00000000-0000-4000-8000-0000000000a1',
        role: 'admin',
        status: 'active',
        organizations: { status: 'active' },
      });
    }
    if (url.pathname.startsWith('/functions/v1/manage-members')) {
      let action = '';
      try {
        const parsed = request.postDataJSON();
        if (parsed && typeof parsed.action === 'string') action = parsed.action;
      } catch {
        // Ohne lesbaren Body gilt der Standardfall.
      }
      if (action === 'list') {
        return json(route, { members: [], invitations: [] });
      }
      return json(route, { status: 'ok', role: 'viewer' });
    }
    if (url.pathname.startsWith('/functions/v1/crm-query-export')) {
      let resource = 'contacts';
      try {
        const parsed = request.postDataJSON();
        if (parsed && typeof parsed.resource === 'string') resource = parsed.resource;
      } catch {
        // Fallback auf contacts.
      }
      return json(route, {
        items: [],
        total: resource === 'contacts' ? 14 : 0,
        page: 1,
        pageSize: 1,
        resource,
      });
    }
    const single = (request.headers()['accept'] ?? '').includes('vnd.pgrst.object');
    return json(route, single ? null : []);
  });
}

async function applyTheme(page, theme) {
  await page.evaluate((th) => {
    const target = th === 'hell' ? 'light' : 'dark';
    window.localStorage.setItem('leadpilot-theme', target);
    document.documentElement.setAttribute('data-theme', target);
  }, theme);
}

async function measureOverflow(page) {
  return page.evaluate(() => {
    const docEl = document.documentElement;
    const main = document.getElementById('main-content');
    const docOverflow = Math.max(0, docEl.scrollWidth - docEl.clientWidth);
    const mainOverflow = main ? Math.max(0, main.scrollWidth - main.clientWidth) : 0;
    return Math.max(docOverflow, mainOverflow);
  });
}

function sha256(filepath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filepath)).digest('hex');
}

async function captureScenario(page, baseUrl, vp, theme, scenario) {
  const filename = `${LABEL}-${scenario.id}-${vp.name}-${theme}.png`;
  const filepath = path.join(OUT_DIR, filename);

  await page.waitForTimeout(300);
  await page.evaluate(() => document.fonts.ready);

  const overflowPx = await measureOverflow(page);
  if (overflowPx > 0) {
    throw new Error(
      `[Screenshot-Gate 185] Horizontaler Ueberlauf (${overflowPx} px) in "${scenario.id}" (${vp.name}/${theme}).`,
    );
  }

  await page.screenshot({ path: filepath, fullPage: false });
  const hash = sha256(filepath);

  let axeFindings = [];
  if (vp.name === '1440') {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    axeFindings = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact ?? 'moderate',
      targets: v.nodes.map((node) => node.target.join(' ')),
    }));
  }

  console.log(`  ✓ ${filename}: overflow=${overflowPx}px, hash=${hash.slice(0, 12)}...`);
  return {
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    viewport: vp.name,
    theme,
    overflowPx,
    hash,
    filename,
    axeFindings,
    url: `${baseUrl}${scenario.path}`,
  };
}

function writeReadme(nachherRecords, beforeRecords) {
  const beforeMap = new Map(
    beforeRecords.map((r) => [`${r.scenarioId}-${r.viewport}-${r.theme}`, r]),
  );

  const matrixRows = nachherRecords.map((r) => {
    const key = `${r.scenarioId}-${r.viewport}-${r.theme}`;
    const prev = beforeMap.get(key);
    const prevHash = prev?.hash ? `\`${prev.hash.slice(0, 12)}\`` : 'neu (n. v.)';
    const status = !prev ? 'neu' : prev.hash === r.hash ? 'gleich' : 'geaendert';
    return `| ${r.scenarioTitle} | ${r.viewport} | ${r.theme} | ${r.overflowPx} px | ${prevHash} | \`${r.hash.slice(0, 12)}\` | ${status} |`;
  });

  const axeRows = nachherRecords.filter((r) => r.viewport === '1440');
  const newAxe = [];
  for (const r of axeRows) {
    const prev = beforeMap.get(`${r.scenarioId}-${r.viewport}-${r.theme}`);
    const prevKeys = new Set(
      (prev?.axeFindings ?? []).flatMap((f) => f.targets.map((t) => `${f.id}|${t}`)),
    );
    for (const finding of r.axeFindings) {
      for (const target of finding.targets) {
        if (!prevKeys.has(`${finding.id}|${target}`)) {
          newAxe.push(
            `| ${r.scenarioTitle} | ${r.theme} | ${finding.id} (${finding.impact}) | \`${target}\` |`,
          );
        }
      }
    }
  }

  const axeTable = axeRows
    .map(
      (r) =>
        `| ${r.scenarioTitle} | ${r.theme} | ${r.axeFindings.length === 0 ? '–' : r.axeFindings.map((f) => `${f.id} (${f.targets.length}×)`).join(', ')} |`,
    )
    .join('\n');

  const maxOverflow = Math.max(0, ...nachherRecords.map((r) => r.overflowPx));

  const md = `# Abnahme-Screenshots Auftrag 185 (Welle 6: Terminologie, Glossar & Polish)

**Auftrag:** 185 – Welle 6: einheitliche Du-Form, ausgebautes Glossar mit Header-Drawer, gekennzeichnete Referenzbasis 2025 und verlinkter Demo-Pfad Lead → Kennzahl
**Vorher-Stand:** \`645b41da\` (Basis \`origin/main\`) · **Nachher-Stand:** Branch \`auftrag-185-terminologie-glossar-polish\`
**Viewports:** 1440 × 900 (Desktop), 768 × 1024 (Tablet), 375 × 812 (Mobil)
**Farbschemata:** Dunkel (Standard) und Hell
**Horizontales Überlauf-Kriterium:** 0 px Pflicht über alle Viewports und Szenarien

## Szenarien

Die von Welle 6 berührten Ansichten:

1. **CRM-Leads (/crm/leads)** – Du-Form, ICP-Badge
2. **Glossar-Drawer im Header (/crm/leads)** – geöffnetes Drawer
3. **Live-Simulation (/crm/live-simulation)** – KPI-Glossar, MQL/SQL-Badges
4. **Kundensegmente (/customers/segments)** – Referenzbasis 2025
5. **Mitgliederverwaltung (/admin/members)** – Du-Form

## Nachweismatrix (SHA-256 gekürzt auf 12 Zeichen)

| Szenario | Viewport | Thema | Überlauf | Vorher | Nachher | Status |
| --- | --- | --- | --- | --- | --- | --- |
${matrixRows.join('\n')}

## a11y-Scan (axe, WCAG A/AA, 1440 px)

| Szenario | Thema | Verstöße (Nachher) |
| --- | --- | --- |
${axeTable}

**Neue Verstöße gegenüber Vorher:** ${
    newAxe.length === 0
      ? 'keine'
      : `\n| Szenario | Thema | Regel | Ziel |\n| --- | --- | --- | --- |\n${newAxe.join('\n')}`
  }

## Zusammenfassung

- Erfasste Nachher-Screenshots: **${nachherRecords.length}**
- Maximaler horizontaler Überlauf: **${maxOverflow} px** (Kriterium 0 px: ${maxOverflow === 0 ? 'eingehalten' : 'verletzt'})
- Neue WCAG-A/AA-Verstöße (1440 px): **${newAxe.length}**
- Hinweise zu CI-Visual-Baselines: Durch die Header-, Simulationsleisten- und Textänderungen weichen die Linux-Snapshots von \`e2e/visual.spec.ts\` erwartet ab und werden nach PR-Eröffnung über \`update-visual-baselines.yml\` erneuert.
`;

  fs.writeFileSync(path.join(OUT_DIR, 'README.md'), md, 'utf8');
  console.log(`\n[Harness 185] README geschrieben nach ${path.join(OUT_DIR, 'README.md')}`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const stopServer = await startViteServer(TARGET_ROOT, port);

  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });

  const records = [];
  const failedScenarios = [];

  try {
    for (const vp of VIEWPORTS) {
      for (const theme of THEMES) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
        });
        await mockSupabase(context);
        const page = await context.newPage();

        await page.goto(`${baseUrl}/login`, { waitUntil: 'networkidle' });
        await applyTheme(page, theme);
        await page.getByLabel(/E-Mail/i).fill(EMAIL);
        await page.getByLabel(/Passwort/i).fill(PASSWORD);
        await page.getByRole('button', { name: /Anmelden/i }).click();
        await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 20_000 });
        await page.getByTestId('header-view-title').waitFor({ timeout: 20_000 });
        await applyTheme(page, theme);

        // Szenarien: die in Auftrag 185 auf PageShell migrierten Seiten.
        const scenarios = [
          {
            id: 'crm-leads',
            title: 'CRM-Leads (Du-Form, ICP-Badge) (/crm/leads)',
            path: '/crm/leads',
            heading: 'Leads & Kontakte',
            category: 'CRM & Pipeline',
          },
          {
            id: 'glossar-drawer',
            title: 'Glossar-Drawer im Header (/crm/leads)',
            path: '/crm/leads',
            heading: 'Leads & Kontakte',
            openGlossary: true,
            category: 'CRM & Pipeline',
          },
          {
            id: 'live-simulation',
            title: 'Live-Simulation (KPI-Glossar, MQL/SQL) (/crm/live-simulation)',
            path: '/crm/live-simulation',
            heading: 'Live-Simulation',
            category: 'CRM & Pipeline',
          },
          {
            id: 'kunden-segmente',
            title: 'Kundensegmente (Referenzbasis 2025) (/customers/segments)',
            path: '/customers/segments',
            heading: 'Kundensegmente (66 Kunden zum 31.12.2025)',
            category: 'Kunden & ICP',
          },
          {
            id: 'admin-members',
            title: 'Mitgliederverwaltung (Du-Form) (/admin/members)',
            path: '/admin/members',
            heading: 'Mitgliederverwaltung',
          },
        ];

        // Client-seitige Navigation über die Sidebar: ein voller Reload würde die
        // gemockte Sitzung verlieren, deshalb keine page.goto() nach dem Login.
        const routeIdByPath = {
          '/crm/leads': 's-leads',
          '/crm/live-simulation': 's-live-simulation',
          '/customers/segments': 's-segmente',
          '/admin/members': 'admin-members',
        };

        for (const scenario of scenarios) {
          if (vp.width < 1024) {
            await page.getByRole('button', { name: 'Hauptmenü umschalten' }).click();
            await page.locator('#mobile-sidebar-drawer').waitFor({ timeout: 10_000 });
          }
          const navItem = page.getByTestId(`nav-item-${routeIdByPath[scenario.path]}`);
          if (!(await navItem.isVisible().catch(() => false)) && scenario.category) {
            const categoryToggle = page.getByRole('button', {
              name: new RegExp(scenario.category, 'i'),
            });
            if (await categoryToggle.first().isVisible().catch(() => false)) {
              await categoryToggle.first().click();
            }
          }
          await navItem.click();
          await page.waitForURL(`**${scenario.path}`, { timeout: 20_000 });
          const drawer = page.locator('#mobile-sidebar-drawer');
          if (await drawer.isVisible().catch(() => false)) {
            await page.getByRole('button', { name: 'Menü schließen', exact: true }).click();
          }
          try {
            await page
              .getByRole('heading', { level: 1, name: scenario.heading })
              .waitFor({ timeout: 20_000 });
          } catch (err) {
            const text = await page.evaluate(
              () => document.querySelector('main')?.innerText.slice(0, 400) ?? '(kein main)',
            );
            console.error(`[Harness 185] ${scenario.id}: URL=${page.url()}\n${text}`);
            await page.screenshot({
              path: path.join(OUT_DIR, `debug-${scenario.id}-${vp.name}-${theme}.png`),
            });
            if (CONTINUE_ON_ERROR) {
              failedScenarios.push(scenario.id);
              continue;
            }
            throw err;
          }
          if (scenario.openGlossary) {
            // Auftrag 185: Glossar-Drawer vor der Aufnahme öffnen (im Vorher-Stand
            // existiert der Auslöser noch nicht – dann wird die Seite ohne Drawer erfasst).
            const trigger = page.getByTestId('glossary-trigger');
            if (await trigger.isVisible().catch(() => false)) {
              await trigger.click();
              await page.getByRole('dialog', { name: 'Glossar' }).waitFor({ timeout: 10_000 });
            }
          }
          records.push(
            await captureScenario(page, baseUrl, vp, theme, {
              id: scenario.id,
              title: scenario.title,
              path: scenario.path,
            }),
          );
          if (scenario.openGlossary) {
            await page.keyboard.press('Escape');
          }
        }

        await context.close();
      }
    }

    fs.writeFileSync(OUT_JSON, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
    console.log(`\n[Harness 185] Lauf "${LABEL}" fertig (${records.length} Screenshots).`);
    if (failedScenarios.length > 0) {
      console.warn(`[Harness 185] Nicht erreichbar: ${[...new Set(failedScenarios)].join(', ')}`);
    }

    if (LABEL !== 'vorher') {
      if (!fs.existsSync(BEFORE_JSON)) {
        throw new Error(
          `Vorher-Manifest fehlt unter ${BEFORE_JSON}. Bitte zuerst --label=vorher ausfuehren.`,
        );
      }
      const beforeRecords = JSON.parse(fs.readFileSync(BEFORE_JSON, 'utf8'));
      writeReadme(records, beforeRecords);
    }
  } finally {
    await browser.close();
    stopServer();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
