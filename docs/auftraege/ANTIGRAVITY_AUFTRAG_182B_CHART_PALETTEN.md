# ANTIGRAVITY_AUFTRAG_182B — Welle 3, Teil b: Chart-Paletten & letzte Rohfarben

> **Builder:** SubQ Savant (OpenCode) · **Prüfer:** unabhängiges Review auf GitHub
> **Basis-Commit:** `cdfe8ad0` (Head `auftrag-182-typografie-tokens`, Stack auf 182a/PR #251) · **Branch:** `auftrag-182b-chart-paletten`
> **Vorgänger:** [ANTIGRAVITY_AUFTRAG_182_TYPOGRAFIE_TOKENS.md](ANTIGRAVITY_AUFTRAG_182_TYPOGRAFIE_TOKENS.md) (Teil a). 182b wird gemergt, nachdem 182a gemergt ist.

## Ziel

Die restlichen rohen `#hex`-Farbwerte im App-Code an benannte Tokens anbinden, damit kein Chart, SVG oder CSS
mehr eigene Farbwerte definiert. Kategoriale Diagramm-Paletten bekommen dafür einen eigenen Token-Satz
(Dark **und** Light), dauerhaft dunkle Flächen bekommen feste helle Ableitungen (Lehre aus Review #251:
theme-abhängige Tokens werden im Light-Theme dunkel). Am Ende steht ein Guard, der neue Rohfarben verbietet,
plus die sichtgeprüfte Screenshot-Matrix und die neu erzeugten Linux-Visual-Baselines.

## Ausgangslage (Inventur gegen `cdfe8ad0`)

| Befund | Zahl |
|---|---|
| Rohe `#hex` außerhalb `global.css`/`tokens/`/Tests/Schutzbereich | **186 in 55 Dateien** |
| Größte Quellen: `DecisionTopologySvg.tsx` (14), `LoginPage.tsx` (11), `printReport.css` (10), `Depth3dBarChart.tsx` (10), `TeamMembersPanel.tsx` (8), `BalancedScorecardPath.tsx` (7), `LeadScoreBadge.tsx` (7), `DashboardTeamsPage.tsx` (7) | |
| Häufigste Werte (kategorial): `#94a3b8` (12), `#ff9900` (12), `#ffb800` (7), `#ff4d4d` (7), `#334155` (5), `#64748b` (4), `#38bdf8` (3) | |
| Häufigste Werte (Flächen/Text): `#1b3d39` (11), `#0c1e1c` (9), `#000` (8), `#cfe3e0` (6), `#041110` (5), `#789a95` (4), `#e6f3f1` (4) | |

## Ausgenommen (Schutzbereich, Nulldiff)

- `src/features/simulation/**` (u. a. `kpiTimeSeriesConfig.ts`, 31 Hex) und `src/features/resources/**` (3 Hex),
  `src/simulation/**`, `src/types/**`, `src/context/**`, `src/services/data/**`.
- Diese Dateien bleiben in der Guard-Baseline eingetragen, bis ein eigener Auftrag sie freigibt.

## Richtungsentscheidungen

1. **Eine zentrale Chart-Palette.** `global.css` definiert `--chart-cat-1` … `--chart-cat-8` (kategoriale
   Serienfarben) mit je einem Wert für `:root` (dark) und `[data-theme='light']`. `chartTheme.ts`
   (`CHART_THEME.seriesPalette`) und alle Chart-Komponenten referenzieren nur noch diese Tokens.
   Kein Chart definiert eine eigene Hex-Palette.
2. **Dauerhaft dunkle Flächen bekommen feste helle Werte.** Kiosk, Print-Report, Chart-Tooltips,
   `DecisionTopologySvg`, dunkle Bildkarten und Ringaussparungen bleiben unabhängig vom Theme dunkel; dort
   werden `--chart-on-dark-*`-Tokens bzw. `color-mix(…, var(--white))` verwendet, nie theme-abhängige
   Text-Tokens (Fehlerbild aus Review #251, Runden 2, 3, 5, 6).
3. **Print ist Papier, nicht Screen.** `printReport.css`/`printReportV2.css` verwenden eine eigene,
   in `global.css` definierte Print-Palette (`--print-*`), damit weißes Papier lesbar bleibt.
4. **Hex nur noch in `global.css`, `tokens/` und Testdateien.** `tokens/` ist Design-System-Referenz
   (CLAUDE.md §2) und bleibt unberührt.
5. **Guard statt Disziplin.** `scripts/checkRawColors.mjs` (analog `checkTypeScale.mjs`) verbietet neue
   Hex-Literale in `src/**` außerhalb der Allowlist; Bestand in `scripts/rawColorsBaseline.json`
   (nur Schutzbereich-Dateien). Kommentare wie „PR #212“ zählen nicht als Farbliteral.

## Ziel-Dateien

| Bereich | Dateien | Aktion |
|---|---|---|
| Auftrag / Ledger / Doku | `docs/auftraege/ANTIGRAVITY_AUFTRAG_182B_CHART_PALETTEN.md`, `docs/BUILD_LOG.md`, `docs/screenshots/auftrag-182b/README.md` | NEU |
| Token-Fundament | `src/styles/global.css`, `src/components/ui/chartTheme.ts`, `src/components/ui/charts/managementChartTheme.ts` | MODIFY |
| Guard | `scripts/checkRawColors.mjs`, `scripts/rawColorsBaseline.json`, `scripts/__tests__/checkRawColors.vitest.ts`, `package.json`, `.github/workflows/ci.yml` | NEU / MODIFY |
| Screenshot-Harness | `scripts/captureAuftrag182bGateScreenshots.mjs` | NEU |
| Migration (Inventurliste, 55 Dateien) | `src/app/**`, `src/components/**`, `src/domain/**`, `src/features/**` (ohne `simulation`, `resources`) | MODIFY |
| Test-Erwartungen | betroffene `*.vitest.ts(x)` | MODIFY |

## Tasks

### Phase 1 – Token-Fundament

- [x] 1. `global.css`: `--chart-cat-1…8` (dark + light, AA-tauglich gegen Chart-Fläche), `--chart-on-dark-*`
      (feste helle Werte für dauerhaft dunkle Flächen), `--print-*`-Palette; fehlende semantische Töne
      (z. B. Info/Blau, Violet/Pink für Kategorien) in der Palette abbilden statt als Rohwert.
- [x] 2. `chartTheme.ts` (`seriesPalette`, ggf. neue Schlüssel) und `managementChartTheme.ts` auf die Tokens
      umstellen; `rgba(0, 217, 198, …)`-Ableitungen durch `color-mix` auf Tokens ersetzen.
- [x] 3. Kontrast-/Paletten-Test ergänzen: alle `--chart-cat-*` in Dark und Light eindeutig unterscheidbar
      und ≥ 3:1 gegen die Chart-Fläche.

### Phase 2 – Migration (Datei für Datei, Commits gruppiert)

- [x] 4. Domain & Shared: `src/domain/**`, `src/app/**`, `src/components/**`.
- [x] 5. Dashboard & Editor: `src/features/dashboard/**` (inkl. Print-CSS, Kiosk, Editor-Statusleiste).
- [x] 6. Übrige Features: `admin`, `auth`, `crm`, `finanzen`, `kunden`, `markt`, `organisation`, `produkt`,
      `strategie`, `unternehmen`, `vertrieb`.
- [x] 7. Nach Migration: 0 Treffer in der Inventur-Menge, Guard-Baseline enthält nur noch Schutzbereich-Dateien.

### Phase 3 – Guard

- [x] 8. `scripts/checkRawColors.mjs` + Baseline + Unit-Test; `npm run lint:raw-colors`; CI-Schritt im Lint-Job.
      Erkennung nur in Farbkontexten (String-/CSS-Wert-Literale), Kommentare und PR-Nummern sind keine Treffer.

### Phase 4 – Sichtprüfung & Baselines

- [x] 9. `captureAuftrag182bGateScreenshots.mjs`: Screenshot-Matrix 1440/768/375 der betroffenen Views,
      SHA-256 vorher/nachher, 0 px horizontaler Overflow, Clipping-Check; Ergebnis-Matrix in
      `docs/screenshots/auftrag-182b/README.md` (nur Text, Bilder lokal).
- [x] 10. Linux-Visual-Baselines über `update-visual-baselines.yml` – **nicht nötig:** Die Baselines wurden in 182a (`75ebc6e2`) nach der Typo-Migration erneuert, und der CI-Lauf des 182b-PR (`49592893184`, 25m47s) hat e2e inkl. `visual.spec.ts` und axe auf den echten Views bestanden.

### Phase 5 – Abschluss

- [x] 11. `docs/BUILD_LOG.md`-Eintrag (Builder-Eintrag; Prüfnachweis folgt als Nachtrag nach dem Review).

## Verifikation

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
```

Zusätzlich: Screenshot-Matrix 1440/768/375, leerer Schutzbereichs-Diff, e2e inkl. Visual-Baselines grün.

## Abnahme

- [x] 0 rohe `#hex` außerhalb `global.css`, `tokens/`, Tests und Schutzbereich (Guard-Baseline nur Schutzbereich).
- [x] Chart-Palette als Tokens (Dark + Light) mit Kontrast-Absicherung; dauerhaft dunkle Flächen mit festen hellen Werten.
- [x] Guard im CI aktiv; Screenshot-Matrix dokumentiert; Visual-Baselines im CI-Lauf `49592893184` grün (e2e + axe über alle Views).
- [ ] Alle Gates grün, unabhängiges Review ohne offene Befunde.
