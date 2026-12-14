# ANTIGRAVITY_AUFTRAG_182 — Welle 3: Typografie & Tokens

> **Builder:** offen (jeder Agent; ein anderer Agent prüft) · **Prüfer:** Unabhängiges Review auf GitHub
> **Basis-Commit:** `f35b748f` (`origin/main`, Stand 14.12.2026) · **Branch:** `auftrag-182-typografie-tokens`
> **Vorgänger:** Welle 1 `180` (A11y), Welle 2 `181` (Motion/Touch) · **Quelle:** LeadPilot UI-Roadmap Welle 3–6

> **Umsetzungsstand 14.12.2026 (Builder):** Welle 3 ist aufgeteilt. **182a** (dieser PR) liefert
> Token-Fundament, Typo-Skala-Migration (alle `text-[Npx]` beseitigt), Typo-Guard und die
> `border-t-4`-Vereinheitlichung. **182b** bleibt offen: restliche Chart-Paletten-`#hex`
> (230 Werte in 73 Dateien, überwiegend kategoriale Diagrammfarben ohne Token-Äquivalent),
> Screenshot-Matrix und die Neuerzeugung der Linux-Visual-Baselines. Grund: Die Baselines
> ändern sich durch die Typo-Migration ohnehin; sie gehören in einen eigenen, sichtgeprüften Lauf.

## Ziel

Die Typografie und die semantischen Farb-Tokens des Frontends vereinheitlichen, ohne Layouts neu zu erfinden:
arbiträre `text-[Npx]`-Größen auf eine benannte Skala abbilden, fehlende Overlay-/Subtle-Tokens für Dark und
Light definieren, Chart-/SVG-Farben an `chartTheme.ts`/CSS-Variablen anbinden und die `border-t-4`-Akzente
auf gerundeten Karten vereinheitlichen.

## Richtungsentscheidungen (Marc delegiert, 14.12.2026)

1. **Font-Paarung bleibt** Inter (Body) + Space Grotesk (Display). Ein Tausch wäre ein Rebrand, kein Polish; die Markenregeln in `readme.md` setzen das Paar.
2. **Light-Theme wird in Welle 3 abgesichert, nicht neu gestaltet:** Jedes neue semantische Token wird in `:root` (dark) **und** `[data-theme='light']` definiert und vom bestehenden Kontrast-Test (`src/styles/__tests__/themeContrast.vitest.ts`) auf AA geprüft. Kein Redesign der hellen Flächen.
3. **Bildseiten-Rückweg (Welle 5):** bleibt als Fallback bestehen; Rückbau ist eine eigene Entscheidung mit Datenmigration, nicht Teil dieser Welle.
4. **Sidebar (Welle 4):** Vollbaum der Routen bleibt erhalten; Welle 4 ergänzt Schnellzugriff/Suche statt zu verdichten.

## Ausgangslage (Audit 14.12.2026 gegen `f35b748f`)

| Befund | Zahl | Ort |
|---|---|---|
| Arbiträre Schriftgrößen `text-[Npx]` | **905** in **155** Dateien | gesamt `src/` |
| Häufigste Werte | 11 px (225), 12 px (202), 13 px (146), 14 px (52), 15 px (37), 10 px (37), 11,5 px (36), 12,5 px (31) | – |
| Benannte Skala (`tailwind.config.js` → `--text-*`) | 6 Stufen: `badge` 11, `meta` 12, `body` 15, `dash-title` 18, `kpi` 24, `kpi-hero` 32 | `src/styles/global.css:129-134` |
| Fehlende semantische Tokens | `--color-surface-subtle` (17 Fallback-Nutzungen), `--color-surface-hover` (5), `--color-backdrop` (0), `--color-danger-hover` (0), `--color-input-bg` (0) | `src/styles/global.css` |
| Rohe `#hex` in `src/**` | **593** (davon `src/features` 450, `src/domain` 75, `src/components` 58, `src/app` 8) | gesamt `src/` |
| `border-t-4`-Akzente | 7 | `SaasMotor`, `CapitalCut` (2×), `SlaSwimlane` (3×), `CapacityNetwork` |
| Helles Theme | vorhanden, `[data-theme='light']` ab `global.css:177` | `src/styles/global.css` |

## Typo-Mapping (verbindliche Politik)

Jeder arbitrigen Größe wird ein Skalen-Slot zugeordnet; die Tabelle wird in
`docs/dashboard/TYPO_SKALA.md` gepflegt:

| Ist-Wert | Slot | Begründung |
|---|---|---|
| 10, 10,5, 11, 11,5 px | `text-badge` (11 px) | Badges, Eyebrows, Chips |
| 12, 12,5 px | `text-meta` (12 px) | Meta-/Standzeilen, Mindestlesbarkeit |
| 13, 13,5 px | `text-body-sm` (13 px, **neu**) | dichteste Fließtext-Stufe (146+21 Vorkommen) |
| 14 px | `text-sm` (14 px, Tailwind-Default) | Formulare, Tabellen |
| 15 px | `text-body` (15 px) | Fließtext, Kacheltitel |
| 18 px | `text-dash-title` (18 px) | Abschnittstitel |
| 20 px | `text-kpi-tile` (20 px, **neu**) | KPI-Kacheltitel |
| 24 px | `text-kpi` (24 px) | Standard-KPI-Zahl |
| 32 px | `text-kpi-hero` (32 px) | Hauptkennzahl |

Neue Stufen (`body-sm`, `kpi-tile`) nur, wenn die Verteilung den Slot belegt – nicht für Einzelfälle.
Ausnahmen (z. B. SVG-Beschriftung mit fester Geometrie) brauchen einen Code-Kommentar mit Begründung.

## Schutzbereichs-Baseline

- Baseline: `f35b748f`
- `src/simulation/**`, `src/types/**`, `src/context/**`, `src/services/data/**`, `src/features/resources/**`: **Nulldiff** (nicht freigegeben).

## Ziel-Dateien

| Bereich | Dateien | Aktion |
|---|---|---|
| Auftrag / Ledger / Doku | `docs/auftraege/ANTIGRAVITY_AUFTRAG_182_TYPOGRAFIE_TOKENS.md`, `docs/dashboard/TYPO_SKALA.md`, `docs/BUILD_LOG.md`, `docs/screenshots/auftrag-182/README.md` | NEU / MODIFY |
| Token-Fundament | `src/styles/global.css`, `tailwind.config.js` | MODIFY |
| Kontrast-Test | `src/styles/__tests__/themeContrast.vitest.ts` | MODIFY |
| Typo-Guard | `scripts/checkTypeScale.mjs`, `scripts/typeScaleBaseline.json`, `scripts/__tests__/checkTypeScale.vitest.ts`, `package.json`, `.github/workflows/ci.yml` | NEU / MODIFY |
| UI-Primitives | `src/components/ui/**` (typografische Klassen), `src/components/ui/chartTheme.ts`, `src/components/ui/charts/**` | MODIFY |
| Features (Batch 1–3) | `src/features/**` (alle Views; `resources` ausgenommen), `src/domain/**`, `src/app/**` | MODIFY |
| Tests & E2E | betroffene `*.vitest.ts(x)`-Erwartungen, `e2e/visual.spec.ts-snapshots/**` (nur über `update-visual-baselines.yml`) | MODIFY |

## Tasks

### Phase 1 – Token-Fundament

- [x] 1. In `src/styles/global.css` (`:root` **und** `[data-theme='light']`) die semantischen Tokens ergänzen: `--color-surface-subtle`, `--color-surface-hover`, `--color-backdrop`, `--color-danger-hover`, `--color-input-bg`; Werte am bestehenden Markenraster ausrichten (Dark Forest Green, Cyan bleibt einzige Primärfarbe). Bestehende Fallbacks (`var(--color-surface-subtle, rgba(…))`) auf den Token ohne Fallback umstellen.
- [x] 2. Typo-Skala erweitern: `--text-body-sm` (13 px) und `--text-kpi-tile` (20 px) in `global.css` + `tailwind.config.js`; Mapping-Tabelle in `docs/dashboard/TYPO_SKALA.md` anlegen.
- [x] 3. `src/styles/__tests__/themeContrast.vitest.ts` um die neuen Token-Paare erweitern (Text auf `surface-subtle`/`surface-hover`/`input-bg`, Dark **und** Light, AA ≥ 4,5:1).
- [x] 4. `Button.tsx` (danger-hover), `Input.tsx`/`Select.tsx` (input-bg) und Modal/Drawer (`backdrop`) auf die neuen Tokens umstellen – `color-mix`/`rgba`-Ersatz entfällt.

### Phase 2 – Typo-Guard (Ratsche)

- [x] 5. `scripts/checkTypeScale.mjs` (analog `checkStyleTokens`): verbietet **neue** `text-[Npx]`-Werte in `src/**/*.tsx`; Bestand in `scripts/typeScaleBaseline.json`. Skript `npm run lint:type-scale` plus CI-Schritt im Lint-Job.
- [x] 6. Unit-Test für Guard und Baseline.

### Phase 3 – Migration in Batches (je ein Commit)

- [x] 7. **Batch 1 – Primitives:** `src/components/ui/**` (ohne `__tests__`), `src/components/pageKit/**`; danach Baseline um die migrierten Dateien reduzieren.
- [x] 8. **Batch 2 – Kern-Views:** `overview`, `dashboard`, `crm`, `simulation` (Screenshot-Paare 1440/768/375 → 182b).
- [x] 9. **Batch 3 – restliche Views:** `markt`, `kunden`, `vertrieb`, `finanzen`, `organisation`, `strategie`, `recht`, `projektkontext`, `geschaeftsmodell`, `produkt`, `unternehmen`, `generic`, `admin`, `auth`, `standalone`; `src/domain/**` und `src/app/**` zuletzt.
- [x] 10. Nach Batch 3: Baseline-Datei leer, d. h. `text-[Npx]` = 0 (Ausnahmen nur mit Begründungskommentar und Baseline-Eintrag).

### Phase 4 – Chart-/SVG-Farben & Border-Akzente

- [ ] 11. (TEILWEISE – 182a) Rohe `#hex`-Werte in Chart-/SVG-Komponenten an `chartTheme.ts` bzw. CSS-Variablen anbinden (Beginn in `src/features/**/charts/**`, `src/features/markt/components/DecisionTopologySvg.tsx` u. a.); kein Hex mehr außerhalb von `global.css`, `tokens/` und Testdateien.
- [x] 12. `border-t-4`-Akzente vereinheitlichen: ein Muster (Border-Breite, Radius-Kopplung, Farbsemantik primary/accent/warning) für `SaasMotor`, `CapitalCut`, `SlaSwimlane`, `CapacityNetwork`; rohes `#FF7A3D` in `CapacityNetwork` → Token.

### Phase 5 – Abschluss

- [ ] 13. (OFFEN – 182b) Visual-Baselines über `update-visual-baselines.yml` neu erzeugen (Linux), Bilder sichtprüfen, Diff-Zusammenfassung in `docs/screenshots/auftrag-182/README.md`.
- [x] 14. `docs/BUILD_LOG.md`-Eintrag, `BUILD_PLAN.md`-Status, `readme.md`/`guidelines` auf den realen Endzustand (Skala, neue Tokens) angleichen.

## Verifikation

```bash
npx tsc --noEmit
npm run lint
npm run lint:type-scale
npm run format:check
npm run verify:quality-budget
npm run verify:licenses
npm test -- --maxWorkers=4
npm run verify
VITE_DASHBOARD_PREVIEW=true npm run build
npx size-limit
```

Zusätzlich: Screenshot-Matrix `1440 / 768 / 375 px` der betroffenen Views (kein horizontaler Overflow,
kein Clipping), leerer Schutzbereichs-Diff, e2e inkl. Visual-Baselines grün.

## Abnahme (Welle 3)

- [x] `text-[Npx]` = 0 (Guard-Baseline leer).
- [x] Alle fünf semantischen Tokens definiert (Dark + Light) und per Kontrast-Test AA-geprüft.
- [ ] Keine rohen `#hex` außerhalb von `global.css`, `tokens/` und Tests.
- [x] `border-t-4` einheitlich gemustert.
- [ ] Alle Gates grün, Visual-Baselines aktualisiert und sichtgeprüft, unabhängiges Review ohne offene Befunde.
