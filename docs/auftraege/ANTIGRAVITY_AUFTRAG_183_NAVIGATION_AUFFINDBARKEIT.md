# ANTIGRAVITY AUFTRAG 183 – Welle 4: Navigation & Auffindbarkeit (Command Palette, Quick-Nav, Badge-Fix, Header-Schärfung)

**Stand:** 2026-12-15
**Branch:** `auftrag-183-navigation-auffindbarkeit` (ab `origin/main` `0b721de6`)
**Builder:** Antigravity
**Vorausgehend:** Auftrag 180 (Welle 1: A11y-Härtung), Auftrag 181 (Welle 2: Motion & Touch), Auftrag 182 & 182b (Welle 3: Typografie, Tokens & Chart-Paletten).

---

## 1. Kontext & Ziel

Nach den Grundlagen-Wellen 1–3 adressiert Welle 4 die **Navigation, Informationsstruktur und Auffindbarkeit** in der täglichen Arbeit („Operate"-Modus laut `PRODUCT.md` für `LeadPilot Dashboard-CRM`):

1. **Globale Command Palette (`Cmd/Ctrl+K` + Header-Trigger):** Tastatur- und mausbedienbare Schnellsuche über alle 41 Standardrouten (+ `/dashboard/alarme`, `/dashboard/kiosk`, Admin-Routen gemäß `isAdmin`), Kategorie- und Pfadtreffer, zuletzt besuchte Routen, tägliche Schnellzugriffe und den Theme-Umschalter.
2. **Sidebar Quick-Filter & „Zuletzt besucht":** Der bewährte vollständige Navigationsbaum (`NAV_CATEGORIES`, 41 Routen in 12 Kategorien — Richtungsentscheidung Nr. 4 aus Auftrag 182) bleibt unverändert erhalten und wird um einen Quick-Filter (kategorieübergreifend über eingeklappte Gruppen) sowie eine per `localStorage` gespeicherte Sektion „Zuletzt besucht“ (max. 5 Routen) ergänzt.
3. **Echter Lead-Badge statt statischer `0`:** Das bisher fest verdrahtete `const leadCount = 0` in `Sidebar.tsx` entfällt. Der Badge liest die reale Kontaktanzahl (`total`) aus der CRM-Liste (`contacts`), sobald ein `QueryClient` und eine aktive Organisations-Sitzung vorliegen, und blendet das Badge sauber aus, solange kein positiver Wert vorliegt.
4. **Visuelle Schärfung & Icon-Bereinigung:**
   - Nav-Emojis (`⚡`, `📁`) in `navData.ts` und `routes.tsx` werden durch reguläre Titel und konsistente Lucide-Icons (`Zap`, `FolderOpen`) in der Sidebar ersetzt.
   - Der Logozusatz `"Enterprise"` in `Sidebar.tsx` wird entsprechend `PRODUCT.md` zu `"Dashboard-CRM"` korrigiert.
   - Der Benutzerblock in `Header.tsx` wird von einer rohen E-Mail-Adresse auf einen formatierten Anzeigenamen, zweistellige Initialen und das Rollenlabel geschärft (vollständige E-Mail als `title`/a11y-Info).

---

## 2. Verbindlicher Rahmen & Schutzbereiche

Verbindliche Regelquellen: `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`.

**Schutzbereiche (`CLAUDE.md` § 6) — NULL-Diff gegen `0b721de6`:**

- `src/simulation/**`
- `src/types/**`
- `src/context/**`
- `src/services/data/**`
- `src/features/resources/**`

> **Architekturhinweis:** Da `src/types/dashboard.ts` (`NavSubItem`) geschützt ist, werden nav-item-spezifische Lucide-Icons in der Sidebar (`ITEM_ICONS`) gemappt statt das Domain-Interface zu verändern. Ebenso importiert `src/components/**` gemäß ESLint `import/no-restricted-paths` nicht aus `src/features/**`.

---

## 3. Ziel-Dateien (Whitelist)

| Datei | Änderung / Zweck |
| --- | --- |
| `docs/auftraege/ANTIGRAVITY_AUFTRAG_183_NAVIGATION_AUFFINDBARKEIT.md` | Dieser Auftrag |
| `src/domain/navData.ts` | Entfernen der Emojis `⚡ ` und `📁 ` aus Nav-Labels |
| `src/app/routes.tsx` | Entfernen der Emojis `⚡ ` und `📁 ` aus `APP_ROUTES`-Titeln |
| `src/components/ui/Icon.tsx` | Ergänzung `FolderOpen` (`folderOpen`) aus `lucide-react` |
| `src/components/layout/recentRoutes.ts` | `localStorage`-Persistenz für max. 5 zuletzt besuchte Routen |
| `src/components/layout/useSidebarLeadCount.ts` | Safe-Hook für echte Kontaktanzahl (`QueryClientContext` + Cache-Subscription) |
| `src/components/layout/commandPaletteItems.ts` | Suchindex, Scoring, Schnellzugriffe & Aktionen für die Command Palette |
| `src/components/layout/CommandPalette.tsx` | Barrierefreier Dialog (`Cmd/Ctrl+K`, Combobox/Listbox, Focus-Trap, ESC/Focus-Return) |
| `src/components/layout/SidebarQuickSection.tsx` | Ausgelagerte Quick-Filter-Leiste & „Zuletzt besucht“-Liste (wahrt `max-lines` ≤ 400) |
| `src/components/layout/Sidebar.tsx` | `"Dashboard-CRM"`, Lucide-Item-Icons, echter Lead-Badge, Integration Quick-Section |
| `src/components/layout/Header.tsx` | Command-Palette-Trigger (`Cmd/Ctrl+K`), geschärfte Nutzeridentität (Name, 2-Char-Initialen, Rolle) |
| `src/components/layout/Layout.tsx` | Tracking besuchter Routen, globaler `Cmd/Ctrl+K`-Shortcut, Einbindung `CommandPalette` |
| `src/components/layout/__tests__/Sidebar.ui.vitest.tsx` | Anpassung auf `"Dashboard-CRM"`, Tests für Quick-Filter & „Zuletzt besucht“ |
| `src/components/layout/__tests__/Sidebar.branch2.ui.vitest.tsx` | Prüfung Badge-Ausblendung ohne Daten + Anzeige realer `contacts`-Summe |
| `src/components/layout/__tests__/Header.ui.vitest.tsx` | Prüfung geschärfter Nutzeridentität & Command-Palette-Trigger |
| `src/components/layout/__tests__/CommandPalette.ui.vitest.tsx` | Keyboard-/A11y-/Such-/Theme-/Admin-/Focus-Return-Tests |
| `src/components/layout/__tests__/recentRoutes.ui.vitest.ts` | Unit-Tests für `localStorage`-Kappung auf 5, Deduplizierung & Fehlerrobustheit |
| `scripts/captureAuftrag183GateScreenshots.mjs` | Vorher/Nachher-Screenshot-Matrix (`1440 / 768 / 375 px`, Dark & Light, Command Palette) |
| `docs/screenshots/auftrag-183/README.md` | Screenshot-Nachweis (Vorher vs. Nachher, Overflow- & Axe-Prüfung) |
| `docs/BUILD_LOG.md` | Builder-Eintrag Auftrag 183 |

---

## 4. Aufgaben-Checkliste

- [x] **4.1 Navigations-Bereinigung & Icons**
  - `src/domain/navData.ts`: `'⚡ Live-Simulation'` -> `'Live-Simulation'`, `'📁 Originalmaterialien & Decks'` -> `'Originalmaterialien & Decks'`.
  - `src/app/routes.tsx`: korrespondierende `title`-Strings in `APP_ROUTES` ohne Emojis.
  - `src/components/ui/Icon.tsx`: `FolderOpen` (`folderOpen`) ergänzen (`zap` existiert bereits).
  - `src/components/layout/Sidebar.tsx`: Item-Icons für `s-live-simulation` (`zap`) und `s-kampagne-internal` (`folderOpen`) über `<NavItem icon={<Icon ... />} />` rendern; `"Enterprise"` neben dem Logo durch `"Dashboard-CRM"` ersetzen.

- [x] **4.2 Lead-Badge ohne statische `0`**
  - `src/components/layout/useSidebarLeadCount.ts`: liest über `React.useContext(QueryClientContext)` und `useOrganization()` via Cache-Subscription (`crmKeys.listsOf('contacts')`) und `ensureQueryData` die echte Anzahl `total` aus `fetchCrmList({ resource: 'contacts', page: 1, pageSize: 1 })`. Läuft absturzfrei ohne `<QueryClientProvider>` / `<AuthProvider>` in isolierten Komponententests.
  - Optionales `leadCount?: number | null` Prop an `Sidebar` für explizite Tests.
  - Badge `<Badge variant="cyan">{leadCount}</Badge>` nur rendern, wenn `typeof leadCount === 'number' && leadCount > 0`.

- [x] **4.3 Sidebar Quick-Filter & „Zuletzt besucht“**
  - `src/components/layout/recentRoutes.ts`: persistiert max. 5 gültige besuchte Routen in `localStorage` (`leadpilot-recent-routes`), schließt ungültige IDs / `not-found` aus, behandelt Storage-Fehler still.
  - `src/components/layout/SidebarQuickSection.tsx` & `Sidebar.tsx`:
    - Quick-Filter-Eingabefeld (`data-testid="sidebar-nav-filter"`, `spellCheck={false}`, `autoComplete="off"`, Clear-Button) filtert über alle Kategorien (inkl. eingeklappten Gruppen und Admin-Sektion bei `isAdmin`) und blendet bei 0 Treffern einen leeren Zustand ein.
    - Sektion „Zuletzt besucht“ (`<section aria-label="Zuletzt besucht">`, `data-testid="quick-nav-item-<id>"`) zeigt bis zu 5 zuletzt besuchte Routen (ohne aktuelle Route und bei inaktivem Filter), gefiltert auf Berechtigungen (`isAdmin`), inkl. Zurücksetzen-Button.
    - Der vollständige 41-Routen-/12-Kategorien-Baum bleibt unangetastet; bestehende `role="group"`-Struktur für die drei Hauptsektionen bleibt erhalten.

- [x] **4.4 Globale Command Palette (`Cmd/Ctrl+K`)**
  - `src/components/layout/commandPaletteItems.ts`: Suchkatalog über alle erlaubten Routen (`APP_ROUTES` ohne `/admin/*` für Nicht-Admins, `/dashboard/kiosk`), tägliche Schnellzugriffe, zuletzt besuchte Routen und Theme-Umschalter; Matching auf Titel, Kategorie, Pfad und Schlüsselwörter (inkl. Umlaut-Normalisierung).
  - `src/components/layout/CommandPalette.tsx`: barrierefreies `role="dialog" aria-modal="true"` (`data-testid="command-palette-dialog"`) mit Combobox/Listbox (`aria-activedescendant`), `ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Escape`, Tab-Focus-Trap, Focus-Return auf das Auslöser-Element und `overscroll-contain`.
  - `src/components/layout/Layout.tsx`: erfasst Routenwechsel in `recentRoutes`, bindet `Cmd/Ctrl+K` (ohne in Eingabefeldern oder bei bereits offenem fremdem `aria-modal`-Dialog zu feuern), steuert Öffnen/Schließen.

- [x] **4.5 Header-Schärfung**
  - `src/components/layout/Header.tsx`: ergänzt kompakten Command-Palette-Trigger (`data-testid="command-palette-trigger"`, Tastaturkürzel-Hinweis auf größeren Viewports) sowie eine geschärfte Benutzerdarstellung (`userDisplayName` oder lesbarer Name aus `userEmail`, 2-Zeichen-Initialen-Avatar, Rollenlabel, vollständige E-Mail im `title`- und A11y-Attribut), überlauffrei bei `375 px`.

- [x] **4.6 Tests, Gates & Screenshot-Nachweis**
  - Unit-/UI-Tests aktualisieren & neu schreiben (`Sidebar`, `Sidebar.branch2`, `Header`, `CommandPalette`, `recentRoutes`).
  - Alle Qualitäts- und Build-Gates grün fahren (`tsc`, `lint`, `lint:type-scale`, `lint:raw-colors`, `format:check`, `verify:quality-budget`, `verify`, `test`, `build`, `size-limit`).
  - Vorher (`0b721de6`) vs. Nachher Screenshot-Matrix über `1440 / 768 / 375 px` (Dark/Light + Command Palette geöffnet), 0 px horizontaler Overflow, Axe-Audit ohne neue Befunde, dokumentiert in `docs/screenshots/auftrag-183/README.md`.
  - Hinweis für CI / Review: Durch die Header-/Sidebar-Änderung (Logo-Label `"Dashboard-CRM"`, Badge-Entfall ohne Leads, Quick-Filter, Command-Palette-Trigger, geschärfte Header-Identität) weichen die Linux-Snapshots von `e2e/visual.spec.ts` erwartungsgemäß ab und müssen nach PR-Eröffnung per `update-visual-baselines.yml` auf Linux aktualisiert werden.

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
git diff 0b721de6 -- src/simulation src/types src/context src/services/data src/features/resources
```

**Abnahmekriterien:**
- Alle 10 Kommandos oben laufen mit Exit Code `0`.
- Schutzbereichs-Diff ist leer.
- `size-limit` Initial-JS bleibt ≤ `180 kB`.
- `max-lines` ≤ `400` in jeder geänderten/neuen Datei, keine Inline-Styles (`style={{}}`), keine rohen Farben oder verbotenen Textgrößen.
- Alle PNGs bleiben lokal unversioniert (`.gitignore`); im Repo liegt nur `docs/screenshots/auftrag-183/README.md`.
