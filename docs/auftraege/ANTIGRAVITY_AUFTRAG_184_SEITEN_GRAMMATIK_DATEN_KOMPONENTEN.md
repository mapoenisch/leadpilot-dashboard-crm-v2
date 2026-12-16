# ANTIGRAVITY AUFTRAG 184 – Welle 5: Seiten-Grammatik & Daten-Komponenten (PageShell, DataState, Table, WebP-Klärung)

**Stand:** 2026-12-16
**Branch:** `auftrag-184-seiten-grammatik-daten-komponenten` (ab `origin/main` `1b7e9254`)
**Builder:** SubQ Savant (OpenCode)
**Vorausgehend:** Auftrag 180 (Welle 1: A11y-Härtung), Auftrag 181 (Welle 2: Motion & Touch), Auftrag 182 & 182b (Welle 3: Typografie, Tokens & Chart-Paletten), Auftrag 183 (Welle 4: Navigation & Auffindbarkeit).

---

## 1. Kontext & Ziel

Welle 5 schließt laut `LeadPilot UI-Roadmap Welle 3–6` die Lücke zwischen den zwei Seitenwelten der App (Inhaltsseiten mit `PageKit`, Arbeitsseiten mit eigenem Markup) und hebt die drei tragenden Daten-Bausteine auf einen gemeinsamen Stand:

1. **Einheitliche Seiten-Grammatik:** Eine gemeinsame Hülle `PageShell` (Container + Hero) für die Arbeits-/Operate-Seiten, die denselben Kopf wie die Inhaltsseiten nutzt (`PageHero`, `pk-*`-Tokens). Die Operate-Seiten bringen bisher eigene `<h1>`-Markup-Varianten, eigene Abstände und teils `text-white` mit (im hellen Theme falsch lesbar).
2. **`DataState.tsx` aufwerten:** Skeleton beim Laden, strukturierter Leerzustand mit optionaler Aktion, `Button` statt rohem `<button>` im Fehlerzustand – bei vollständig rückwärtskompatibler API.
3. **`Table.tsx` vervollständigen:** optionale Sortierung mit `aria-sort`, Zeilen-Aktionen, Ergebniszähler-/Pagination-Slot und `text-meta`-Kopfzeilen.
4. **WebP-Bildseiten-Altlast klären:** Bestand, Kosten und Rückbaurisiko des `PAGE_PRESENTATION`-Rückwegs dokumentieren. **Kein Rückbau ohne ausdrückliche Entscheidung von Marc** (offene Richtungsentscheidung Nr. 1 der Roadmap).

---

## 2. Verbindlicher Rahmen & Schutzbereiche

Verbindliche Regelquellen: `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, `LeadPilot UI-Roadmap Welle 3–6`.

**Schutzbereiche (`CLAUDE.md` § 6) — NULL-Diff gegen `1b7e9254`:**

- `src/simulation/**`
- `src/types/**`
- `src/context/**`
- `src/services/data/**`
- `src/features/resources/**`

> **Architekturhinweis:** `DataBasisPage` importiert aus dem Schutzbereich `src/services/data/sourceFreshness` – der Import bleibt unverändert, nur die Seitenhülle wird umgestellt. `src/components/**` importiert gemäß ESLint `import/no-restricted-paths` nicht aus `src/features/**`; `PageShell` liegt daher in `src/components/layout` und nutzt `pageKit` als gemeinsame Basis.

---

## 3. Ziel-Dateien (Whitelist)

| Datei | Änderung / Zweck |
| --- | --- |
| `docs/auftraege/ANTIGRAVITY_AUFTRAG_184_SEITEN_GRAMMATIK_DATEN_KOMPONENTEN.md` | Dieser Auftrag |
| `src/components/pageKit/PageHero.tsx` | Optionales `eyebrow`, neuer `actions`-Slot, `titleId`, `glossary`-Schalter (Standardverhalten unverändert) |
| `src/components/pageKit/pageKit.css` | Styles für `pk-hero__aside` / `pk-hero__actions` |
| `src/components/layout/PageShell.tsx` | **Neu:** gemeinsame Hülle für Arbeitsseiten (`pk-page`-Container + `PageHero`) |
| `src/components/layout/__tests__/PageShell.ui.vitest.tsx` | **Neu:** Test für h1-Eindeutigkeit, `aria-labelledby`, Actions-Slot |
| `src/components/ui/DataState.tsx` | Skeleton-Loading, strukturierter Empty-State mit Aktion, `Button` im Error-State, neue optionale Props |
| `src/components/ui/__tests__/DataState.ui.vitest.tsx` | **Neu:** Zustände, Rückwärtskompatibilität, Aktion/Retry |
| `src/components/ui/Table.tsx` | Sortierung (`aria-sort`), Zeilen-Aktionen, Ergebniszähler, Pagination-Slot, `text-meta`-Kopf |
| `src/components/ui/__tests__/Table.ui.vitest.tsx` | Erweiterung um Sortier-/Aktions-/Zähler-Tests |
| `src/features/admin/pages/MembersPage.tsx` | Migration auf `PageShell`; Tabelle mit Ergebniszähler/-Pagination-Slot |
| `src/features/admin/pages/DashboardTeamsPage.tsx` | Migration auf `PageShell` (Lade-, Demo- und Hauptzustand); Zustände über `DataState` |
| `src/features/admin/pages/AuditPage.tsx` | Migration auf `PageShell` |
| `src/features/admin/pages/AdminAlarmsPage.tsx` | Migration auf `PageShell` (entfernt `text-white`) |
| `src/features/admin/pages/SystemHealthPage.tsx` | Migration auf `PageShell` |
| `src/features/admin/pages/RolloutPrepPage.tsx` | Migration auf `PageShell` |
| `src/features/dashboard/pages/DashboardAlarmsPage.tsx` | Migration auf `PageShell` |
| `src/features/overview/pages/DataBasisPage.tsx` | `DataBasisShell` durch `PageShell` ersetzen (alle Zustände teilen eine h1) |
| `scripts/captureAuftrag184GateScreenshots.mjs` | Vorher/Nachher-Screenshot-Matrix (`1440 / 768 / 375 px`, Dark & Light, Overflow- & Axe-Prüfung) |
| `docs/screenshots/auftrag-184/README.md` | Screenshot-Nachweis (Vorher vs. Nachher) |
| `docs/BUILD_LOG.md` | Builder-Eintrag Auftrag 184 |

---

## 4. Aufgaben-Checkliste

- [x] **4.1 Gemeinsame Seitenhülle**
  - `PageHero`: `eyebrow` optional; `actions?: ReactNode` rechts im Hero; `titleId?: string` für `aria-labelledby`; `glossary?: boolean` (Standard `true`, Operate-Seiten nutzen `false`). Bestehende Props und Ausgabe der 32 Inhaltsseiten bleiben unverändert.
  - `PageShell`: rendert `<section aria-labelledby>` mit `pk-page`, zentriertem `max-w`-Container, konsistentem Abstand und `PageHero`; optional `testId`, `eyebrow`, `description`, `actions`, `className`.
  - Migration der acht Operate-/Admin-Seiten aus der Whitelist: eigener `<h1>`-Block entfällt, äußere `p-[var(--space-6)]`-Doppelung (Layout liefert bereits Padding) entfällt; alle sichtbaren Texte, Rollen und Test-IDs bleiben gleich.
  - Behebt `text-white`-Überschriften auf Dashboard-Teams und Admin-Alarmen, die im hellen Theme nicht lesbar sind.

- [x] **4.2 `DataState` aufwerten (rückwärtskompatibel)**
  - Loading: Skeleton-Zeilen (`Skeleton`, `aria-hidden`) plus status-Text für Screenreader (`role="status"`, visuell verborgen).
  - Empty: Titel (`emptyTitle`, Standard abgeleitet), Text (`emptyText`) und optionale Aktion (`emptyAction?: { label, onClick }`).
  - Error: `errorTitle` + `errorText` + Retry über die `Button`-Komponente (`onRetry`, `retryLabel`).
  - Alle bisherigen Aufrufer (37 Dateien) kompilieren und verhalten sich fachlich gleich; bestehende Texte bleiben Standardwerte.

- [x] **4.3 `Table` vervollständigen**
  - Optionale Sortierung: `sort?: { key, direction }`, `onSortChange?`, `Column.sortable?`; Kopf als Button, `th` mit `aria-sort` (`ascending`/`descending`/`none`), Wechsel asc → desc → aufheben.
  - `rowActions?: (row: T) => ReactNode` mit eigenem Kopf (`rowActionsLabel`, Standard „Aktionen“).
  - Ergebniszähler (`resultCount`, optional `totalCount`) und `pagination`-Slot unter der Tabelle.
  - Kopfzeilen über `text-meta` statt `text-badge uppercase`.
  - `MembersPage` nutzt Zähler und Pagination-Slot; `DesignSystemPage`-Doku bleibt lauffähig.

- [x] **4.4 WebP-Bildseiten-Rückweg klären (kein Rückbau)**
  - Befund in `docs/BUILD_LOG.md` festhalten: aktiver Stand ist `PAGE_PRESENTATION = 'html'`; der Rückweg ist ein Schalter über `HTML_PAGES`/`ImagePage` und hält `imagePage`-Code, Fallback-Tests und WebP-Assets am Leben.
  - Empfehlung dokumentieren (Rückbau nur mit eigener Entscheidung + Datenmigration, siehe Roadmap-Richtungsentscheidung 1). Kein Codeänderung an diesem Punkt.

- [x] **4.5 Tests, Gates & Screenshot-Nachweis**
  - Unit-/UI-Tests für `PageShell`, `DataState`, `Table`; betroffene Seiten-Tests grün.
  - Alle Qualitäts- und Build-Gates grün fahren (`tsc`, `lint`, `lint:type-scale`, `lint:raw-colors`, `format:check`, `verify:quality-budget`, `verify`, `test`, `build`, `size-limit`).
  - Vorher (`1b7e9254`) vs. Nachher Screenshot-Matrix über `1440 / 768 / 375 px` (Dark/Light) der migrierten Seiten, 0 px horizontaler Overflow, Axe-Audit ohne neue Befunde, dokumentiert in `docs/screenshots/auftrag-184/README.md`.
  - Hinweis für CI / Review: Durch die Hero-Umstellung der Admin-Seiten weichen Linux-Snapshots von `e2e/visual.spec.ts` erwartungsgemäß ab und müssen nach PR-Eröffnung per `update-visual-baselines.yml` auf Linux aktualisiert werden.

---

## 5. Pflicht-Verifikation (`CLAUDE.md` § 7)

```bash
npx tsc --noEmit
npm run lint
npm run lint:type-scale
npm run lint:raw-colors
npm run format:check
npm run verify:quality-budget
npm test -- --maxWorkers=4
npm run verify
VITE_DASHBOARD_PREVIEW=true npm run build
npx size-limit
git diff 1b7e9254 -- src/simulation src/types src/context src/services/data src/features/resources
```

**Abnahmekriterien:**
- Alle 10 Kommandos oben laufen mit Exit Code `0`.
- Schutzbereichs-Diff ist leer.
- `size-limit` Initial-JS bleibt ≤ `180 kB`.
- `max-lines` ≤ `400` in jeder geänderten/neuen Datei, keine Inline-Styles (`style={{}}`), keine rohen Farben oder verbotenen Textgrößen.
- Alle PNGs bleiben lokal unversioniert (`.gitignore`); im Repo liegt nur `docs/screenshots/auftrag-184/README.md`.
