# Auftrag 175 – Executive Dashboard: lesbare Mindestskalierung, echte Vorschauwerte, heller Modus, Typo-Skala, ruhige Leseansicht

**Status:** Umgesetzt (Builder-Gates grün, bereit für Review). Builder: **Antigravity** (festgelegt von Marc am 03.12.2026). Detailauftrag geschrieben von Claude Code auf Basis von Audit und Critique. Prüfer: ein anderer Agent als Antigravity nach `CLAUDE.md` §4.1.
**Basis:** `main` nach Merge von PR #223 (Auftrag 174b) und PR #224 (`639fafde`). Branch `auftrag-175-dashboard-p1`.
**Ziel:** Alle P1-Befunde aus dem Impeccable-Audit und der Impeccable-Critique vom 03.12.2026 beheben. Danach ist jede Kachel bei jeder Darstellung lesbar, die Vorschau zeigt glaubwürdige Werte, der helle Modus ist vollständig lesbar, Text folgt einer festen Größenskala und die Leseansicht zeigt keine Editor-Steuerung.
**Herkunft der Befunde:** Audit (`.impeccable/audit/2026-12-03T18-09-35Z__src-features-dashboard.md`, 11/20) und Critique (`.impeccable/critique/2026-12-03T18-09-35Z__src-features-dashboard.md`, 25/40). Beide wurden auf der Editor-Vorschau `dashboard-vorschau.html?bereich=editor_v2` bei 1440, 768 und 390 px erstellt, in Editor und Leseansicht, Stand `f94ee7a2` (inhaltsgleich mit `main` für `src/features/dashboard`). Die Screenshots bleiben lokal.

## 0. Einordnung und Entscheidungen Marc (03.12.2026)

1. **Builder ist Antigravity.** Claude Code hat nur den Detailauftrag geschrieben und baut nicht.
2. **Ein Auftrag für alle P1-Befunde.** Kleinere Befunde (P2/P3) folgen später in eigenen Aufträgen.
3. **Reihenfolge:** Die Kachel-Skalierung (B1) hat Vorrang und wird zuerst umgesetzt.
4. **Die Vorschau-Route wird auch für Demos genutzt.** Deshalb muss sie glaubwürdige Werte zeigen (B2). Bisher galt sie nur als Testumgebung.
5. **B1 ist eine Restlücke aus 174b.** Abnahmekriterium K2 aus Auftrag 174b verlangt mindestens 11 px Schrift. Die Einpassung darf heute trotzdem bis auf Faktor 0,05 verkleinern. B1 schließt diese Lücke, 174b wird nicht neu geöffnet.

## 1. Befunde und Abnahme

### Befundbeschreibung (Audit/Critique 03.12.2026)

- **B1 – Einpassung verkleinert bis zur Unlesbarkeit.** `TILE_FIT_MIN_SCALE = 0.8` (`components/tileFit.ts:11`) dient nur der Meldung der Mindestgröße. Die eigentliche Einpassung sucht ab `low = 0.05` (`tileFit.ts:74`), begrenzt nach unten auf `0.05` (`tileFit.ts:90`) und engt in `TileFitBox.tsx:75` bei Restüberlauf weiter bis 0,05 ein. In der Leseansicht bei 1440 px rendern „Team und HR“ (Tabelle), „Pipeline nach Stufe“ (Trichter) sowie Linien- und Ring-Diagramme mit etwa 5–7 px Schrift, klein und zentriert in einer sonst leeren Kachel.
- **B2 – Platzhalterwerte in der Vorschau.** `preview/editorPreviewData.ts:48` liefert für jede Kennzahl ohne Musterreihe `1234` bzw. `3.2` (Verhältnis), `:190` ebenfalls `1234`. ARR, Umsatzerlöse, EBITDA, Aktive Kunden und die Pipeline-Kacheln zeigen deshalb alle „1.234“, ARPA und CAC zeigen „3,2“. Daneben stehen echte Vorjahreswerte, sodass widersinnige Deltas entstehen, zum Beispiel „Umsatzerlöse 1.234 EUR · Vorjahr 164.000 EUR · Veränderung −162.766 EUR“. Betroffen ist auch `preview/previewLiveStore.ts:31`.
- **B3 – Heller Modus unlesbar.** Im Dashboard-Bereich steht 160× `text-white` in 47 Dateien, dazu `bg-black/x` und feste Farbliterale in den Diagrammen. Mit `[data-theme='light']`, umschaltbar über das App-Layout, misst der Dashboard-Umschalter (`components/editor/selection/DashboardSwitcherV2.tsx:233`) für „Persönlich“ einen Kontrast von 1,40 : 1 und für „Executive Dashboard (V2 Beta)“ 1,29 : 1. Feste Diagrammfarben stehen in `charts/DepthSparklineChart.tsx:157, 208, 229, 245, 309`, `charts/DepthGaugeChart.tsx:169, 204`, `charts/Depth3dBarChart.tsx:302` und `charts/DepthFunnelChart.tsx:121`.
- **B4 – Mikrotypografie als System.** 197× `text-[9|9.5|10|10.5|11px]` im Dashboard-Bereich, zum Beispiel `time/TileStandLine.tsx:107` (`text-[10.5px] leading-tight`), `components/DashboardTile.tsx:248` und `preview/PreviewBannerV2.tsx:33`. Der Detektor meldet bei 1440 px 156× zu kleinen UI-Text, 139× Text unter 11 px und 44× zu enge Zeilenhöhe (1,25). Die Größenstufen liegen nur 1,14 : 1 auseinander, eine hervorgehobene Hauptkennzahl gibt es nicht.
- **B5 – Leseansicht zeigt Editor-Steuerung, Kopf dominiert.** Auch die Leseansicht (Button „Vorschau“) zeigt Abbrechen, Speichern, Rückgängig/Wiederholen und den Inspector-Schalter. Der Moduswechsel zurück ist ein durchgestrichenes Auge mit der Beschriftung „Editor“. Der Kopf hat auf dem Desktop zwei Zeilen mit 15 Steuerelementen. Bei 390 × 844 px belegt er etwa 60 % der Höhe, für Kacheln bleiben etwa 340 px. Fundstellen: `components/editor/EditorTopBarV2.tsx:177`, `:184`, `:289`, `:344–362`.

### Abnahmekriterien

| Befund | Abnahmekriterium |
| ------ | ---------------- |
| B1 | Kein Einpassfaktor unter `TILE_FIT_MIN_SCALE` (0,8), weder in `fitTileContent` noch in der DOM-Nachkorrektur in `TileFitBox`. Passt der Inhalt bei 0,8 nicht, greift in dieser Reihenfolge: (a) im Editor die Mindestgröße aus 174b (die Kachel wird beim Öffnen angehoben, als ungespeicherte Änderung), (b) in Leseansicht, Kiosk und normaler Ansicht wird die Kachel höher dargestellt (174b K2 „Bestandslayouts“), (c) ist auch das nicht möglich, zeigt die Kachel eine Kurzform (Kernwert plus Link „Details“ bzw. „Werte als Tabelle“). Messung per E2E über alle Darstellungsarten bei 1440 und 1024 px: kleinste gerenderte Schrift im Kachelkörper ≥ 11 px, KPI-Zahl ≥ 20 px, weiterhin keine Scrollleiste und kein Überstand (174b K2/K5 bleiben grün). |
| B2 | Die Vorschau zeigt für jede Kennzahl mit Referenzwert diesen Wert aus dem Katalog, also dieselbe Quelle, die auch die Vorjahres- und Stand-Angaben speist. Kein Kachelwert „1.234“ oder „3,2“, sofern es nicht der echte Referenzwert ist. Für Kennzahlen ohne Referenzwert steht ein plausibler, als Beispielwert gekennzeichneter Wert. Deltas sind fachlich stimmig. Unit-Test über alle aktiven Katalogeinträge: Vorschauwert = Referenzwert, wo einer existiert. |
| B3 | Im Dashboard-Bereich gibt es kein `text-white`, `bg-black/…` oder festes Farbliteral mehr, außer begründeten Ausnahmen (zum Beispiel weiße Schrift auf festem Primärfarbton), die im BUILD_LOG gelistet sind. Kontrast ≥ 4,5 : 1 für Text (≥ 3 : 1 für großen Text und Bedienelement-Ränder) in beiden Themes. Gemessen per Harness über alle sichtbaren Textknoten in Editor und Leseansicht bei 1440 px. Screenshot-Matrix in beiden Themes. |
| B4 | Eine dokumentierte Typo-Skala (Token oder Tailwind-Theme, keine neuen Abhängigkeiten): Fließ- und Meta-Text ≥ 12 px, Badges/Eyebrows ≥ 11 px, Stufenabstand ≥ 1,2 : 1. Mehrzeilige Stand- und Erläuterungszeilen mit Zeilenhöhe ≥ 1,4. Je Dashboard lässt sich eine Hauptkennzahl hervorheben, Vorschlag des Builders in §7. Impeccable-Detektor auf der Vorschau-URL bei 1440 px: `tiny-text` und `undersized-ui-text` jeweils ≤ 10 % des heutigen Werts, verbleibende Fälle begründet. |
| B5 | Die Leseansicht zeigt nur: Dashboard-Titel, Zeitraum/Pipeline-Filter, Zeitpunktwahl, Report und einen klar beschrifteten Button „Bearbeiten“ (Stift-Icon) zurück in den Editor. Speichern, Abbrechen, Rückgängig/Wiederholen und der Inspector-Schalter fehlen dort. Im Editor liegen Kiosk, Report und Versionen in einem Menü „Mehr“, sodass der Kopf bei 1440 px einzeilig ist. Bei 390 × 844 px belegt der Kopf höchstens 25 % der Höhe, Filter öffnen sich in einem Sheet. Alle bisherigen Funktionen bleiben per Maus, Touch und Tastatur erreichbar (Tastenkürzel unverändert). |

## 2. Reproduktion

Ohne Datenbank, wie in 174b T0:

1. `npm run dev` starten und `http://localhost:5173/dashboard-vorschau.html?bereich=editor_v2` bei 1440 px öffnen. Auf „Vorschau“ klicken und bis „Team und HR“ bzw. „Pipeline nach Stufe“ scrollen (B1). In der oberen Reihe die Werte ablesen (B2).
2. In der Konsole `document.documentElement.setAttribute('data-theme','light')` ausführen und den Dashboard-Umschalter oben links ansehen (B3).
3. Impeccable-Detektor ausführen: `impeccable detect --json "<URL>" --viewport 1440x900` (B4).
4. Viewport auf 390 × 844 px stellen und die Höhe des Kopfbereichs messen. In der Leseansicht die Kopfleiste ansehen (B5).

## 3. Umsetzung in prüfbaren Schritten

- [x] **T0 – Vorher-Stand messen.** Harness `scripts/captureAuftrag175GateScreenshots.mjs` nach dem Vorbild von 174b. Gemessen werden kleinste Schrift je Kachel, Kontrast aller Textknoten in beiden Themes, Detektor-Zählwerte, Kopfhöhe bei 390 px und eine Werteliste der Vorschau. Vorher-Build `639fafde`.
- [x] **T1 – Einpassung mit Untergrenze (B1).** `tileFit.ts` und `TileFitBox.tsx` begrenzen den Faktor auf `TILE_FIT_MIN_SCALE`. Rückfall in der Reihenfolge (a)–(c) aus §1. Unit-Tests in `tileFit*.vitest.ts`, E2E-Messung in `e2e/dashboard-tile-fit-preview.spec.ts` (Mindestschrift).
- [x] **T2 – Vorschauwerte aus dem Katalog (B2).** `editorPreviewData.ts` und `previewLiveStore.ts` lesen Referenzwerte aus dem Katalog statt Konstanten. Unit-Test über alle aktiven Einträge.
- [x] **T3 – Farben nur über Tokens (B3).** `text-white` und `bg-black/x` im Dashboard-Bereich werden durch semantische Tokens ersetzt, Diagrammfarben über `THEME` bzw. CSS-Variablen. Hex-Fallbacks in `var(--token,#hex)` werden dort entfernt, wo sie angefasst werden. Kontrastmessung in beiden Themes.
- [x] **T4 – Typo-Skala (B4).** Größenstufen als Token bzw. im Tailwind-Theme festlegen, arbiträre `text-[…px]` im Dashboard-Bereich auf die Skala umstellen, Zeilenhöhen anpassen. Hervorhebung einer Hauptkennzahl nach §7.
- [x] **T5 – Leseansicht und Kopfleiste (B5).** `EditorTopBarV2` je nach Modus reduzieren, Menü „Mehr“, Button „Bearbeiten“, mobiles Filter-Sheet. Vorhandene E2E-Tests der Kopfleiste nachziehen.
- [x] **T6 – Gates und Doku.** Pflicht-Verifikation (`CLAUDE.md` §7), Screenshot-Matrix `docs/screenshots/auftrag-175/README.md` (1440/768/375, beide Themes, Editor und Leseansicht), Nachher-Messung mit dem T0-Harness, Impeccable-Nachlauf (`/impeccable audit` und `/impeccable critique` auf derselben Vorschau-URL, Scores und Befundzahlen im BUILD_LOG gegen 11/20 und 25/40), BUILD_LOG, `BUILD_PLAN.md` (aktueller Auftrag).

## 4. Ziel-Dateien (Einstiegspunkte)

| Bereich | Dateien |
| ------- | ------- |
| Einpassung (B1) | `src/features/dashboard/components/tileFit.ts`, `components/TileFitBox.tsx`, `components/DashboardTile.tsx`, `components/editor/grid/tileMinSizes.ts` |
| Vorschauwerte (B2) | `preview/editorPreviewData.ts`, `preview/previewLiveStore.ts`; Katalog nur lesend (`model/catalog/*`) |
| Farben (B3) | `components/editor/selection/DashboardSwitcherV2.tsx`, `components/charts/*`, alle Dateien im Dashboard-Bereich mit `text-white`/`bg-black/` |
| Typografie (B4) | `time/TileStandLine.tsx`, `components/TileValue.tsx`, `components/DashboardTile.tsx`, `preview/PreviewBannerV2.tsx`, `tailwind.config.js` bzw. `src/styles/global.css` (nur neue Größen-Tokens) |
| Kopfleiste (B5) | `components/editor/EditorTopBarV2.tsx`, `components/EditorToolbar.tsx`, `preview/DashboardEditorPreview.tsx` |
| Tests | `components/__tests__/*`, `e2e/dashboard-tile-fit-preview.spec.ts`, Kopfleisten-E2E |
| Doku | `docs/BUILD_LOG.md`, `docs/screenshots/auftrag-175/README.md`, `BUILD_PLAN.md` |

Muss der Builder weitere Dateien ändern, begründet er das im BUILD_LOG.

## 5. Grenzen

- Schutzbereiche nach `CLAUDE.md` §6 bleiben unberührt (leerer Diff gegen `639fafde`). Der Katalog wird nur gelesen.
- Keine neuen Abhängigkeiten, keine Datenmigration, keine Änderung gespeicherter Layouts ohne Speichern durch den Nutzer.
- Farbwerte der Tokens bleiben unverändert. Geändert wird nur, welche Tokens genutzt werden. Neue Tokens nur für die Typo-Skala.
- Kiosk, Druck und Bericht: Verbesserungen durch geteilte Renderer sind erwünscht, Rückschritte nicht (Vorher/Nachher-Screenshots).
- Kein visueller Neuentwurf (Farbwelt, Schrift Inter, Kachelform bleiben). P2/P3-Befunde aus Audit und Critique gehören nicht zu diesem Auftrag.

## 6. Übergang

Nach Review und Merge baut Marc die App neu (`npm run build:production`) und liefert sie auf Netlify aus. Danach folgt ein Smoke-Test durch Marc in beiden Themes. Offene P2-Befunde (Touch-Ziele Tablet, Sprachmix/Raw-Keys, kleinere Darstellungsfehler) kommen in einen Folgeauftrag.

## 7. Festlegungen des Builders

- **Hauptkennzahl (B4):** `TileDisplayOptions.isPrimaryKpi?: boolean` in `dashboardConfigV2.ts`, umschaltbar im Inspector (`InspectorPresentationTab.tsx`, Checkbox „Als Hauptkennzahl hervorheben“). Hervorgehobene Kacheln erhalten `ring-1 ring-primary/50 bg-primary-soft/15` sowie das Badge `Hauptkennzahl` im Kopf.
- **Kurzform-Fallback (B1c):** Greift erst nach verzögerter Prüfung (~120 ms), falls (a) Editor-Anhebung und (b) Leseansicht-Höhenanpassung den Inhalt bei `TILE_FIT_MIN_SCALE = 0,8` nicht unterbringen können. Zeigt den formatierten Kernwert (`22 px`) mit Direktlink „Details“ bzw. „Werte als Tabelle“.
- **Dokumentierte Farbausnahmen (B3):** `bg-rose-600 ... text-white` in `AlarmBell.tsx:45`, `RemoveSectionDialog.tsx:46` und `AlarmSection.tsx:378` (weiße Schrift auf festem Warn-/Löschfarbton mit ausreichendem Kontrast in beiden Themes).
