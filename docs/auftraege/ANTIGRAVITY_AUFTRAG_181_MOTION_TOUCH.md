# ANTIGRAVITY_AUFTRAG_181 — Welle 2: Motion, Micro-Interactions & Touch-Sicherheit

> **Builder:** Antigravity · **Prüfer:** Unabhängiges Review auf GitHub (`@codex review` bzw. `/<agent> review`)  
> **Basis-Commit:** `1d326702` (`origin/main`) · **Branch:** `auftrag-181-motion-touch`

## Ziel

Behebung der Motion-, Micro-Interaction- und Touch-Befunde aus den fünf Review-Läufen (`$impeccable audit`, `$emil-design-eng`, `$ui-ux-pro-max`, `$design-taste-frontend`, `$web-design-guidelines`):

1. **Button-Refactor (`Button.tsx`):** `useState(hover)` sowie `onMouseEnter`/`onMouseLeave` entfernen und durch reine CSS-`:hover`-Varianten ersetzen (keine unnötigen Re-Renders); `transition-[all_var(--duration-fast,150ms)_ease-in-out]` auf explizite Eigenschaften (`background-color,border-color,color,transform`) mit `duration-150 ease-out` umstellen; aktives Press-Feedback `active:scale-[0.97]` (nur wenn aktiv, `motion-reduce:active:scale-100`) ergänzen.
2. **Alle `transition-all`-Stellen in `src/` abbauen:** Sämtliche `transition-all` / `transition-[all...]`-Vorkommen in UI-Primitives und Features auf explizite CSS-Properties und `ease-out` (≤ 200 ms) umstellen; klickbare/pressbare Karten und Segmented-Toggles (`WhatIfCockpit`, `FunnelSourceToggle`, `TileQuickSizeSelector`, `NewDashboardDialogV2`, `NumberStepper`) mit dezentem `active:scale-[0.98]` (bzw. `0.97` bei kompakten Buttons) und `motion-reduce:active:scale-100` ausstatten.
3. **Inline-Hover-Styles in CSS-Klassen überführen:** `onMouseEnter`/`onMouseLeave`-Style-Mutationen in `NavItem.tsx`, `Table.tsx`, `Modal.tsx`, `NumberStepper.tsx`, `OperationsHub.tsx`, `PerformancePulse.tsx` und `SourceDecisionFlow.tsx` durch CSS-/Tailwind-Hover-Klassen ersetzen (`src/features/resources/` bleibt als Schutzbereich unangetastet).
4. **Pointer-Gating, Touch-Sicherheit & `transform-origin`:**
   - `tailwind.config.js`: `future: { hoverOnlyWhenSupported: true }` aktivieren.
   - `src/styles/global.css` & `src/components/pageKit/pageKit.css`: verbliebene CSS-`:hover`-Regeln hinter `@media (hover: hover) and (pointer: fine)` einfassen; global `touch-action: manipulation` und `-webkit-tap-highlight-color: transparent` auf `button, a, [role='button'], input, select, summary` setzen; `--ease-out` und `--duration-fast` definieren.
   - `transform-origin` am Trigger-Anker (`origin-top`, `origin-top-left`, `origin-top-right`) in `Select.tsx`, `DealKanbanCard.tsx`, `EditorToolbar.tsx`, `DashboardSwitcherMenuV2.tsx` und `EditorTopBarActionsV2.tsx` setzen.
5. **`prefers-reduced-motion` differenzieren:** In `src/styles/global.css` die pauschale `transition-duration: 0.01ms !important`-Regel auf `*` entfernen, sodass schnelle Farb-/Opacity-Zustandsquittungen erhalten bleiben, während Keyframe-Animationen, `scroll-behavior`, `.pulse-live`/`.live-kpi-pulse` und räumliche/Größen-Transitions (`motion-reduce:transition-none`, `motion-reduce:transition-[background-color,...]`) bei reduzierter Bewegung deaktiviert werden.
6. **Ungenutzte Dependency entfernen:** `framer-motion` (0 Verwendungen im Code) aus `package.json`, `package-lock.json` und `vite.config.ts` (`manualChunks`) entfernen; `verify:licenses` und `size-limit` prüfen.

## Schutzbereichs-Baseline

- Baseline: `1d326702`
- `src/simulation/**`, `src/types/**`, `src/context/**`, `src/services/data/**`, `src/features/resources/**`: **Nulldiff** (nicht freigegeben).

## Ziel-Dateien

| Bereich | Dateien | Aktion |
|---|---|---|
| Auftrag / Ledger / Screenshots | `docs/auftraege/ANTIGRAVITY_AUFTRAG_181_MOTION_TOUCH.md`, `docs/BUILD_LOG.md`, `docs/screenshots/auftrag-181/README.md` | NEU / MODIFY |
| Konfiguration & Dependencies | `tailwind.config.js`, `package.json`, `package-lock.json`, `vite.config.ts` | MODIFY |
| Globales & PageKit CSS | `src/styles/global.css`, `src/components/pageKit/pageKit.css` | MODIFY |
| UI-Primitives | `src/components/ui/Button.tsx`, `src/components/ui/Card.tsx`, `src/components/ui/NavItem.tsx`, `src/components/ui/Tabs.tsx`, `src/components/ui/Select.tsx`, `src/components/ui/Table.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/NumberStepper.tsx`, `src/components/ui/Drawer.tsx`, `src/components/ui/Charts.tsx`, `src/components/ui/charts/DonutRingChart.tsx`, `src/components/ui/charts/DivergingBarChart.tsx`, `src/components/ui/charts/MonteCarloHistogramChart.tsx`, `src/components/ui/charts/ChartTooltip.tsx`, `src/components/ui/charts/SteppedFunnelChart.tsx` | MODIFY |
| App-Routing (Schutzbereich-Wrapper) | `src/app/routePages.tsx` (`data-resources-root`-Wrapper ohne Eingriff in `src/features/resources/**`) | MODIFY |
| Features (Motion, Origins, Hover) | `src/features/finanzen/components/WhatIfCockpit.tsx`, `src/features/crm/components/LeadQualificationDrawer.tsx`, `src/features/crm/components/DealKanbanCard.tsx`, `src/features/crm/components/KanbanColumn.tsx`, `src/features/kunden/components/SegmentFields.tsx`, `src/features/vertrieb/components/FunnelSourceToggle.tsx`, `src/features/vertrieb/components/FunnelStufenChart.tsx`, `src/features/produkt/components/OperationsHub.tsx`, `src/features/overview/components/PerformancePulse.tsx`, `src/features/overview/components/SourceDecisionFlow.tsx`, `src/features/unternehmen/pages/LocationPage.tsx`, `src/features/dashboard/components/DashboardGrid.tsx`, `src/features/dashboard/components/TileQuickSizeSelector.tsx`, `src/features/dashboard/components/TileResizeHandle.tsx`, `src/features/dashboard/components/TileExplanation.tsx`, `src/features/dashboard/components/EditorToolbar.tsx`, `src/features/dashboard/components/charts/DepthGaugeChart.tsx`, `src/features/dashboard/components/charts/ChartReadout.tsx`, `src/features/dashboard/components/editor/sections/SectionAreaGridV2.tsx`, `src/features/dashboard/components/editor/EditorCanvasV2.tsx`, `src/features/dashboard/components/editor/canvas/CanvasTileCard.tsx`, `src/features/dashboard/components/editor/WidgetLibraryV2.tsx`, `src/features/dashboard/components/editor/selection/NewDashboardDialogV2.tsx`, `src/features/dashboard/components/editor/selection/DashboardSwitcherV2.tsx`, `src/features/dashboard/components/editor/selection/DashboardSwitcherMenuV2.tsx`, `src/features/dashboard/components/editor/topbar/EditorTopBarActionsV2.tsx` | MODIFY |
| Tests & E2E | `src/app/__tests__/routePages.branch.ui.vitest.tsx`, `src/components/ui/__tests__/Button.ui.vitest.tsx`, `src/components/ui/__tests__/Charts.ui.vitest.tsx`, `src/components/ui/__tests__/NavItem.ui.vitest.tsx`, `src/components/ui/__tests__/Table.ui.vitest.tsx`, `src/components/ui/__tests__/Select.ui.vitest.tsx`, `src/components/ui/__tests__/Modal.ui.vitest.tsx`, `src/components/ui/__tests__/NumberStepper.ui.vitest.tsx`, `src/components/ui/__tests__/NumberStepper.branch2.ui.vitest.tsx`, `e2e/dashboard-rollout-prep.spec.ts` | MODIFY |

## Tasks

- [x] 1. `tailwind.config.js` (`future.hoverOnlyWhenSupported`), `src/styles/global.css` (`--ease-out`, `--duration-fast`, Touch-Defaults, `@media (hover: hover) and (pointer: fine)` für alle CSS-`:hover`-Regeln, differenziertes `prefers-reduced-motion`) und `src/components/pageKit/pageKit.css` anpassen.
- [x] 2. `Button.tsx` von React-State-Hover befreien, explizite Transitions + `ease-out` + `active:scale-[0.97]` einbauen; `NavItem.tsx`, `Table.tsx`, `Modal.tsx`, `NumberStepper.tsx`, `Card.tsx`, `Tabs.tsx`, `Select.tsx`, `Drawer.tsx`, `Charts.tsx` bereinigen.
- [x] 3. Alle übrigen `transition-all`-Stellen, redundante `onMouseEnter`/`onMouseLeave`-Style-Mutationen (`OperationsHub`, `PerformancePulse`, `SourceDecisionFlow`) sowie `origin-*`-Anker in den Feature-Komponenten aktualisieren.
- [x] 4. `framer-motion` aus `package.json`, `package-lock.json` und `vite.config.ts` entfernen.
- [x] 5. Unit-Tests (`Button`, `NavItem`, `Table`, `Select`, `Modal`, `NumberStepper`, `NumberStepper.branch2`) auf das neue CSS-/Motion-/Origin-Verhalten anpassen und erweitern.
- [x] 6. Alle Pflicht-Gates (`tsc`, `lint`, `format:check`, `verify:quality-budget`, `verify:licenses`, `test`, `verify`, `build`, `size-limit`), Screenshot-Matrix `1440 / 768 / 375 px` (inkl. Pointer- vs. Touch-Hover- und Reduced-Motion-Nachweis), leerer Schutzbereichs-Diff und `docs/BUILD_LOG.md`.

## Verifikation

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm run verify:quality-budget
npm run verify:licenses
npm test -- --maxWorkers=4
npm run verify
VITE_DASHBOARD_PREVIEW=true npm run build
npx size-limit
```
