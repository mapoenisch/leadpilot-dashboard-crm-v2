# ANTIGRAVITY_AUFTRAG_180 — Welle 1: Barrierefreiheit (Headings, Landmarks, Fokus & Formulare)

> **Builder:** Antigravity · **Prüfer:** Unabhängiges Review auf GitHub (`@codex review` bzw. `/<agent> review`)  
> **Basis-Commit:** `d8db2232` (`origin/main`) · **Branch:** `auftrag-180-a11y-haertung`

## Ziel

Behebung der Accessibility- und Semantik-Befunde aus den fünf Review-Läufen (`$impeccable audit`, `$impeccable critique`, `$ui-ux-pro-max`, `$web-design-guidelines`):

1. **Genau eine `<h1>` pro Seite:** Der App-Chrome-Titel in `Header.tsx` wird von `<h1>` auf `<p data-testid="header-view-title">` umgestellt; operative Seiten ohne eigene `<h1>` im `<main>`-Landmark erhalten eine barrierefreie `<h1 className="sr-only">` (analog `EditorTopBarV2.tsx`), damit jede Route exakt eine `<h1>` besitzt ohne Visual-Baselines zu brechen.
2. **Eindeutige Landmark-Namen (`landmark-unique`):** Kachel-Hinweisbereiche (`role="region"`) in `DashboardTile.tsx` erhalten eindeutige zugängliche Namen je Kachel (`Hinweise zur Datenqualität: <Titel>` bzw. bei doppelten Kacheln eindeutig).
3. **Sichtbarer `:focus-visible`-Ersatz statt blindem `outline-none` (WCAG 2.4.7):** Alle interaktiven Steuerelemente in UI-Primitives, Shell, CRM, Simulation und Dashboard erhalten einen sichtbaren `focus-visible:ring-2 focus-visible:ring-primary` (bzw. `focus-visible:outline` für SVG-Zellen).
4. **Formular-Fehlerverknüpfung:** `Input.tsx` und `Select.tsx` setzen `aria-invalid`, verknüpfen Helper-/Error-Texte per `aria-describedby` und zeichnen Fehlermeldungen mit `role="alert"` aus.
5. **Dialog-Scroll-Containment & Error-Boundary:** `Modal.tsx` und `Drawer.tsx` erhalten `overscroll-contain`; `RouteErrorBoundary.tsx` ersetzt das Emoji `⚠️` durch ein Lucide-Icon und kapselt die rohe Fehlermeldung in einem einklappbaren Detailbereich (`<details>`).

## Schutzbereichs-Baseline

- Baseline: `d8db2232`
- `src/simulation/**`, `src/types/**`, `src/context/**`, `src/services/data/**`, `src/features/resources/**`: **Nulldiff** (nicht freigegeben).

## Ziel-Dateien

| Bereich | Dateien | Aktion |
|---|---|---|
| Auftrag / Ledger / Screenshots | `docs/auftraege/ANTIGRAVITY_AUFTRAG_180_A11Y_HAERTUNG.md`, `docs/BUILD_LOG.md`, `docs/screenshots/auftrag-180/README.md` | NEU / MODIFY |
| Layout & Navigation | `src/components/layout/Header.tsx`, `src/components/layout/SimulationBar.tsx`, `src/components/layout/Sidebar.tsx` | MODIFY |
| UI-Primitives | `src/components/ui/NavItem.tsx`, `src/components/ui/Tabs.tsx`, `src/components/ui/Select.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/NumberStepper.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/Drawer.tsx`, `src/components/ui/RouteErrorBoundary.tsx`, `src/components/ui/SectionHeader.tsx` | MODIFY |
| Operative `<h1>`-Seiten | `src/app/NotFoundPage.tsx`, `src/app/routePages.tsx`, `src/features/dashboard/pages/PersonalExecutiveDashboard.tsx`, `src/features/dashboard/pages/DashboardTileDetailPage.tsx`, `src/features/dashboard/pages/DashboardAlarmsPage.tsx`, `src/features/dashboard/preview/RolloutPrepPreview.tsx`, `src/features/admin/pages/AdminAlarmsPage.tsx`, `src/features/admin/pages/RolloutPrepPage.tsx`, `src/features/crm/pages/LeadsPage.tsx`, `src/features/crm/pages/CompaniesPage.tsx`, `src/features/crm/pages/DealsPage.tsx`, `src/features/crm/components/ActivitiesView.tsx`, `src/features/simulation/LiveDashboardView.tsx`, `src/features/unternehmen/pages/LocationPage.tsx` | MODIFY |
| Dashboard & CRM Fokus / Landmarks | `src/features/dashboard/components/DashboardTile.tsx`, `src/features/dashboard/components/charts/HeatmapChart.tsx`, `src/features/dashboard/components/ConfiguratorAdvanced.tsx`, `src/features/dashboard/components/EditorToolbar.tsx`, `src/features/dashboard/components/editor/inspector/threshold/ThresholdFormFields.tsx`, `src/features/dashboard/components/editor/selection/DashboardSwitcherMenuV2.tsx`, `src/features/crm/components/DealsKanbanBoard.tsx` | MODIFY |
| Tests & E2E | `src/app/__tests__/routePages.branch.ui.vitest.tsx`, `src/components/layout/__tests__/Header.ui.vitest.tsx`, `src/components/layout/__tests__/LayoutSupplement.characterization.ui.vitest.tsx`, `src/components/ui/__tests__/Input.ui.vitest.tsx`, `src/components/ui/__tests__/Select.ui.vitest.tsx`, `src/components/ui/__tests__/RouteErrorBoundary.ui.vitest.tsx`, `src/features/dashboard/__tests__/DashboardTileStates.ui.vitest.tsx`, `src/features/dashboard/__tests__/alarmViews.ui.vitest.tsx`, `src/features/admin/pages/__tests__/RolloutPrepPage.ui.vitest.tsx`, `e2e/crm-query-export.spec.ts` | MODIFY |

## Tasks

- [x] 1. `Header.tsx` von `<h1>` auf `<p data-testid="header-view-title">` umstellen; fehlende `<h1 className="sr-only">` in den operativen Hauptseiten ergänzen; zugehörige Unit- und E2E-Selektoren nachziehen.
- [x] 2. `DashboardTile.tsx` Landmark-`aria-label` eindeutig machen (`Hinweise zur Datenqualität: ${title}` bzw. eindeutig bei gleichen Titeln) und Test in `DashboardTileStates.ui.vitest.tsx` anpassen.
- [x] 3. Alle interaktiven `outline-none` / `focus:outline-none`-Stellen der Ziel-Dateien mit sichtbarem `:focus-visible`-Ring versehen.
- [x] 4. `Input.tsx` und `Select.tsx` mit `aria-invalid`, `aria-describedby` und `role="alert"` härten und Tests ergänzen.
- [x] 5. `Modal.tsx` / `Drawer.tsx` mit `overscroll-contain` versehen; `RouteErrorBoundary.tsx` mit Lucide `AlertTriangle` und `<details>`-Fehlerdetails umbauen; `Sidebar.tsx` `▲`/`▼` als `aria-hidden="true"` kennzeichnen.
- [x] 6. Alle Pflicht-Gates (`tsc`, `lint`, `format:check`, `verify`, `verify:quality-budget`, `test`, `build`, `size-limit`), Screenshot-Matrix `1440 / 768 / 375 px`, leerer Schutzbereichs-Diff und `docs/BUILD_LOG.md`.

## Verifikation

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm run verify:quality-budget
npm test -- --maxWorkers=4
npm run verify
npm run build
npx size-limit
```
