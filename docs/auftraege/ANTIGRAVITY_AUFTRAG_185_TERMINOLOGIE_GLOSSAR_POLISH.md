# ANTIGRAVITY AUFTRAG 185 – Welle 6: Terminologie, Glossar & Polish

**Stand:** 2026-12-16
**Branch:** `auftrag-185-terminologie-glossar-polish` (ab `origin/main` `645b41da`)
**Builder:** SubQ Savant (OpenCode)
**Vorausgehend:** Auftrag 180 (Welle 1: A11y-Härtung), Auftrag 181 (Welle 2: Motion & Touch), Auftrag 182 & 182b (Welle 3: Typografie, Tokens & Chart-Paletten), Auftrag 183 (Welle 4: Navigation & Auffindbarkeit), Auftrag 184 (Welle 5: Seiten-Grammatik & Daten-Komponenten).

---

## 1. Kontext & Ziel

Welle 6 ist laut `LeadPilot UI-Roadmap Welle 3–6` die Abschlusswelle der UI-Roadmap. Sie vereinheitlicht die Sprache der Oberfläche, macht Fachkürzel überall erklärbar und kennzeichnet statische Referenzwerte sauber:

1. **Einheitliche Du-Form** in allen UI-Texten, Tooltips, Fehlermeldungen und Leerzuständen (statt formellem „Sie/Ihr/Ihre“).
2. **Glossar ausbauen** (u. a. ICP, SQL, MQL) und in Kachel-Erklärungen, Live-Simulation und CRM-Badges anwenden; dazu ein zentrales **Glossar-Drawer im Header**.
3. **Statische ARR-Referenzen** (`411840`) als „Referenzbasis 2025“ kennzeichnen oder aus Baseline-Daten speisen – nie still als Live-Wert ausgeben.
4. **Demo-Pfad „Lead → Kennzahl“ verlinken:** Die Live-Kennzahlen in der Simulationsleiste werden zu echten Navigationszielen (Leads → CRM-Leads, Won → Deal-Pipeline, ARR → Live-Simulation/KPI).
5. **Abschluss-Gate:** kompletter Re-Run der fünf Abnahme-Reviews (Ziel ≥ 18/20 der Finding-Verträge passing, 0 offene P0/P1/P2).

---

## 2. Verbindlicher Rahmen & Schutzbereiche

Verbindliche Regelquellen: `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, `LeadPilot UI-Roadmap Welle 3–6`.

**Schutzbereiche (`CLAUDE.md` § 6) — NULL-Diff gegen `645b41da`:**

- `src/simulation/**`
- `src/types/**`
- `src/context/**`
- `src/services/data/**`
- `src/features/resources/**`

**Dokumentierte Ausnahmen der Du-Form (Schutzbereich, bleibt unverändert):**

- `src/services/data/sourceFreshness.ts` – „Bitte melden Sie sich erneut an.“
- `src/features/resources/components/ResourceViewerContent.tsx` – „Ihr Browser unterstützt …“

Beide Stellen sind im BUILD_LOG als offene Kleinigkeit vermerkt; sie dürfen nur mit einem eigenen Schutzbereichs-Auftrag geändert werden. Die juristischen Zitate (`src/domain/rechtData.ts`, Satzungstext) bleiben in ihrer Urkundensprache.

---

## 3. Ziel-Dateien (Whitelist)

**Produktcode**

| Datei | Änderung / Zweck |
| --- | --- |
| `src/config/glossary.ts` | Glossar um ICP, SQL, MQL, ACV, KPI, CRM, SLA erweitert; sortierte Einträge für das Drawer |
| `src/components/pageKit/GlossaryText.tsx` | Zusätzlich `GlossaryTerm` (einzelnes Kürzel als `abbr`) |
| `src/components/layout/GlossaryDrawer.tsx` | **Neu:** zentrales Glossar-Drawer mit Suche |
| `src/components/layout/Header.tsx` | Glossar-Button (Icon + zugänglicher Name), optionaler `onOpenGlossary`-Prop |
| `src/components/layout/Layout.tsx` | Drawer-Zustand und Rendern von `GlossaryDrawer` |
| `src/components/layout/SimulationBar.tsx` | „Lead → Kennzahl“-Links (Leads, Won, ARR), Glossar-Auszeichnung, kein stiller 411.840-€-Fallback |
| `src/features/dashboard/components/TileStatus.tsx` | Formelzeile über `GlossaryText` |
| `src/features/dashboard/time/TileStandLine.tsx` | Datenstand-Zeile über `GlossaryText` |
| `src/features/simulation/components/KpiTimeSeriesDetailView.tsx` | KPI-Label über Glossar; „Referenzbasis 2025“ statt „Baseline 2025“ |
| `src/features/simulation/components/ManagementTierView.tsx` | Kartenlabels über Glossar; „Referenzbasis 2025“ statt „Baseline“ |
| `src/features/simulation/components/kpiTimeSeriesConfig.ts` | `netRevenue`-Fallback auf neutrale Null-Statistik; `411840` bleibt nur noch explizite Baseline |
| `src/features/simulation/LiveDashboardView.tsx` | Status-Filter/Badges (MQL, SQL) als `GlossaryTerm`, Tabellenköpfe über Glossar |
| `src/features/crm/components/LeadsKpiGrid.tsx` | ICP-Badge als `GlossaryTerm` |
| `src/features/vertrieb/pages/FunnelPage.tsx` | Du-Form im Fehlertext |
| `src/features/kunden/components/RevenueStaircase.tsx` | Summen aus den Segmentdaten berechnet, als „Referenzbasis 2025“ gekennzeichnet |
| `src/features/finanzen/services/whatIfModel.ts` | ungenutztes statisches `startingArr` entfernt |
| `src/app/NotFoundPage.tsx` | Du-Form |
| `src/features/auth/pages/LoginPage.tsx` | Du-Form |
| `src/features/crm/components/LeadConversionModal.tsx` | Du-Form |
| `src/features/crm/services/leadConversionService.ts` | Du-Form |
| `src/features/admin/components/InvitationForm.tsx` | Du-Form |
| `src/features/admin/pages/MembersPage.tsx` | Du-Form |
| `src/features/simulation/components/MeasureManagerModal.tsx` | Du-Form |
| `src/features/simulation/components/MultiScenarioComparisonModal.tsx` | Du-Form |
| `src/features/simulation/components/RunActionModal.tsx` | Du-Form |
| `src/features/dashboard/pages/PersonalExecutiveDashboard.tsx` | Du-Form |
| `src/features/dashboard/components/detail/TileDetailContent.tsx` | eindeutige Formulierung statt ambigem „Sie“ |
| `src/features/dashboard/hooks/useDashboardEditor.ts` | eindeutige Formulierung statt ambigem „Sie“ |
| `src/features/dashboard/hooks/useDashboardDraftActions.ts` | eindeutige Formulierung statt ambigem „Sie“ |
| `src/services/crm/crmListService.ts` | Du-Form in Fehlermeldungen |
| `src/features/generic/GenericDocView.tsx` | „Sie schließt“ → „Die Software schließt“ |
| `src/domain/unternehmenData.ts` | „Sie verbleiben“ → „Diese verbleiben“ |

**Tests**

| Datei | Änderung / Zweck |
| --- | --- |
| `src/components/layout/__tests__/GlossaryDrawer.ui.vitest.tsx` | **Neu:** Liste, Suche, Leerzustand, geschlossener Zustand |
| `src/components/layout/__tests__/Header.ui.vitest.tsx` | Glossar-Button und seine Abwesenheit ohne Handler |
| `src/components/layout/__tests__/LayoutSupplement.characterization.ui.vitest.tsx` | SimulationBar im Router, Links statt Textknoten |
| `src/components/layout/__tests__/SimulationBar.ui.vitest.tsx` | Router-Hülle, Link-Ziele, ARR-Glossar |
| `src/components/layout/__tests__/SimulationBar.mobile.ui.vitest.tsx` | Router-Hülle |
| `src/components/layout/__tests__/SimulationBar.branch3.ui.vitest.tsx` | Router-Hülle |
| `src/components/pageKit/__tests__/PageHero.glossary.ui.vitest.tsx` | Welle-6-Kürzel und `GlossaryTerm` |
| `src/features/admin/components/__tests__/InvitationForm.vitest.tsx` | neue Du-Form-Meldung |
| `src/features/kunden/components/__tests__/RevenueStaircase.branch2.ui.vitest.tsx` | Referenzbasis-Beschriftung |
| `src/features/simulation/components/__tests__/ManagementTierView.branch.ui.vitest.tsx` | Glossar-Label, Referenzbasis |
| `src/features/simulation/components/__tests__/ManagementTierView.characterization.ui.vitest.tsx` | Glossar-Label, Referenzbasis |
| `src/features/simulation/components/__tests__/MeasureManagerModal.characterization.ui.vitest.tsx` | neue Du-Form-Meldung |
| `src/features/simulation/components/__tests__/MultiScenarioComparisonModal.branch.ui.vitest.tsx` | neue Du-Form-Meldung |
| `src/features/simulation/components/__tests__/RunActionModal.characterization.ui.vitest.tsx` | neue Du-Form-Meldung |
| `src/features/simulation/components/__tests__/kpiTimeSeriesConfig.characterization.ui.vitest.tsx` | neutraler `netRevenue`-Fallback |

**Nachweise**

| Datei | Änderung / Zweck |
| --- | --- |
| `scripts/captureAuftrag185GateScreenshots.mjs` | Vorher/Nachher-Screenshot-Matrix (1440/768/375 px, Dark & Light, Overflow- & Axe-Prüfung) |
| `docs/screenshots/auftrag-185/README.md` | Screenshot-Nachweis (Vorher vs. Nachher) |
| `docs/BUILD_LOG.md` | Builder-Eintrag Auftrag 185 |

---

## 4. Aufgaben-Checkliste

- [x] **4.1 Einheitliche Du-Form**
  - Alle direkten Anreden in UI-Texten auf Du umgestellt (`Sie/Ihr/Ihre/Ihnen` → `du/dein/deine/dir`), inklusive Fehlermeldungen, Tooltips und Leerzuständen der Whitelist-Dateien.
  - Ambiges „Sie“ am Satzanfang, das ein Objekt meint (Kachel, Serverfassung), durch das Substantiv ersetzt („Die Kachel …“, „Die Fassung …“).
  - Inhalts-„Sie“ (Software, Leads) umformuliert, wo es wie eine Anrede wirkt; juristische Zitate bleiben.
  - Schutzbereichs-Ausnahmen (`sourceFreshness.ts`, `ResourceViewerContent.tsx`) unverändert.

- [x] **4.2 Glossar & Header-Drawer**
  - `GLOSSARY` um `ICP`, `SQL`, `MQL`, `ACV`, `KPI`, `CRM`, `SLA` erweitert; bestehende Einträge unverändert.
  - `GlossaryTerm` rendert ein bekanntes Kürzel als `<abbr title>`; unbekannte Begriffe bleiben Klartext.
  - Angewendet in: Kachel-Erklärungen (`TileStatus`, `TileStandLine`), Live-Simulation (`SimulationBar`, KPI-Labels in `KpiTimeSeriesDetailView`/`ManagementTierView`, Status-Badges in `LiveDashboardView`), CRM-Badges (`LeadsKpiGrid`).
  - Header hat einen Glossar-Button (`BookOpen`-Icon, `aria-label="Glossar öffnen"`); `Layout` öffnet `GlossaryDrawer` (bestehendes `Drawer`-Primitive, Suche über alle Begriffe, Definitionen als Liste, Leerzustand bei keinem Treffer).
  - Drawer per Escape/Overlay/Close schließbar, Fokus kommt zum Auslöser zurück (Verhalten des `Drawer`-Primitives).

- [x] **4.3 Referenzbasis 2025 statt stiller Live-Werte**
  - `kpiTimeSeriesConfig`: `netRevenue`-Fallback ohne Finanzdaten liefert neutrale Null-Statistik (wie EBITDA/Cashflow); der Wert `411840` bleibt ausschließlich als explizite `baseline` für das Referenz-Badge erhalten.
  - Anzeigen: „Baseline 2025“ → „Referenzbasis 2025“ (`KpiTimeSeriesDetailView`, `ManagementTierView`); im Management-Banner „Referenzbasis 2025“ vor ARR/MRR.
  - `RevenueStaircase`: Schritte und Gesamtsumme aus den Segmentdaten berechnet (kein zweites hartes `411840`), Überschrift und Summenblock als „Referenzbasis 2025“ gekennzeichnet.
  - `whatIfModel`: ungenutztes `startingArr` entfernt (Projektion rechnet aus Kunden × ACV).
  - `SimulationBar`: ARR-Fallback ist `0` statt `411840`.

- [x] **4.4 Demo-Pfad „Lead → Kennzahl“ verlinken**
  - In der Simulationsleiste sind die Live-Werte Links: `Leads` → `/crm/leads`, `Won` → `/crm/deals`, `ARR` → `/crm/live-simulation`.
  - Links sind Tastatur-fokussierbar und bekommen `title`-Erklärungen („Zur Lead-Liste“, „Zur Deal-Pipeline“, „Zur KPI-Detailanalyse“).

- [x] **4.5 Abschluss-Gate: fünf Reviews**
  - Kompletter Re-Run der fünf Abnahme-Reviews über `npx vitest run --config vitest.v23-findings.config.ts` (`dataSimulation`, `frontend`, `integrations`, `qualityRelease`, `security`).
  - Ergebnis: **5/5 Dateien, 20/20 Finding-Verträge passing**, 0 offene P0/P1/P2 (Matrix im BUILD_LOG).

- [x] **4.6 Tests, Gates & Screenshot-Nachweis**
  - Neue/angepasste UI-Tests für `GlossaryDrawer`, `Header`, `SimulationBar`, Glossar-Funktion und Baseline-Anzeige; Gesamtsuite 508/508 Dateien, 3909/3909 Tests grün.
  - Alle Qualitäts- und Build-Gates grün (Abschnitt 5).
  - Vorher (`645b41da`) vs. Nachher: 30 Screenshots über 1440/768/375 px (Dark/Light), 0 px horizontaler Overflow, Axe-Audit ohne neue Befunde, dokumentiert in `docs/screenshots/auftrag-185/README.md`.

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
npx vitest run --config vitest.v23-findings.config.ts
git diff 645b41da -- src/simulation src/types src/context src/services/data src/features/resources
```

**Abnahmekriterien:**
- Alle Kommandos oben laufen mit Exit Code `0`; das Abschluss-Gate 4.5 erreicht 20/20 und 0 P0/P1/P2.
- Schutzbereichs-Diff ist leer (0 Byte).
- `size-limit`: Initial-JS 164,28 kB gzip (≤ `180 kB`), größtes Chunk 79,41 kB gzip (≤ `250 kB`).
- `max-lines` ≤ `400` in jeder geänderten/neuen Datei, keine Inline-Styles (`style={{}}`), keine rohen Farben oder verbotenen Textgrößen.
- Alle PNGs bleiben lokal unversioniert (`.gitignore`); im Repo liegt nur `docs/screenshots/auftrag-185/README.md`.
