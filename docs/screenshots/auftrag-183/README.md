# Abnahme-Screenshots Auftrag 183 (Welle 4: Navigation & Auffindbarkeit)

**Auftrag:** 183 – Welle 4: Command Palette (`Cmd/Ctrl+K`), Sidebar Quick-Filter & „Zuletzt besucht“, Lead-Badge-Fix, Nav-Icons & Header-Identität
**Vorher-Stand:** `0b721de6` (Basis `origin/main`) · **Nachher-Stand:** Branch `auftrag-183-navigation-auffindbarkeit`
**Viewports:** 1440 × 900 (Desktop), 768 × 1024 (Tablet), 375 × 812 (Mobil)
**Farbschemata:** Dunkel (Standard) und Hell
**Horizontales Überlauf-Kriterium:** 0 px Pflicht über alle Viewports und Szenarien

## Szenarien

1. **Shell & Header (/dashboard)** – Geschärfte Benutzeridentität, Command-Palette-Trigger im Header, Produktzusatz `Dashboard-CRM` und Live-Badge (`14` Leads im Mock statt statischer `0`).
2. **CRM-Navigation & Quick-Nav (/crm/leads)** – Nach vorherigem Besuch von `/dashboard` erscheint `Zuletzt besucht` in der Sidebar (unter `1024 px` mit geöffnetem Drawer inkl. Quick-Filter & Lucide-Icons ohne Emojis).
3. **Command Palette (Cmd/Ctrl+K)** – Geöffnete Schnellsuche über `/dashboard` mit Filterung (`Finanzen`), neu ab Auftrag 183.

## Nachweismatrix (SHA-256 gekürzt auf 12 Zeichen)

| Szenario | Viewport | Thema | Überlauf | Vorher | Nachher | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Shell & Header (/dashboard) | 1440 | dunkel | 0 px | `5183e5f984a5` | `ae82d59713f9` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 1440 | dunkel | 0 px | `e8edb2e8c1b8` | `860435748a4d` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 1440 | dunkel | 0 px | neu (n. v.) | `a54938b47701` | neu |
| Shell & Header (/dashboard) | 1440 | hell | 0 px | `9d57d7c0d4a0` | `064944f12c2d` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 1440 | hell | 0 px | `cef4453b771b` | `6b352ebd17df` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 1440 | hell | 0 px | neu (n. v.) | `a56f51f70b2d` | neu |
| Shell & Header (/dashboard) | 768 | dunkel | 0 px | `b009ef50fd7c` | `15a44f9693aa` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 768 | dunkel | 0 px | `7003c0e199f0` | `704b03281b19` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 768 | dunkel | 0 px | neu (n. v.) | `659e5ccae1a3` | neu |
| Shell & Header (/dashboard) | 768 | hell | 0 px | `65c748e040df` | `79202fe92a02` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 768 | hell | 0 px | `1e6ba92a3433` | `11ce74a59229` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 768 | hell | 0 px | neu (n. v.) | `0ae4f48c4cc0` | neu |
| Shell & Header (/dashboard) | 375 | dunkel | 0 px | `fbf52d74ee38` | `5c4da0935f28` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 375 | dunkel | 0 px | `105b98666efb` | `c13ff3ab466b` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 375 | dunkel | 0 px | neu (n. v.) | `7ca05abb938c` | neu |
| Shell & Header (/dashboard) | 375 | hell | 0 px | `ffa0eb874c80` | `d359926b13a7` | geaendert |
| CRM-Navigation & Quick-Nav (/crm/leads) | 375 | hell | 0 px | `726064afd89d` | `88ff12b1aeb3` | geaendert |
| Command Palette (Cmd/Ctrl+K) | 375 | hell | 0 px | neu (n. v.) | `a402ae6f06fb` | neu |

## a11y-Scan (axe, WCAG A/AA, 1440 px)

| Szenario | Thema | Verstöße (Nachher) |
| --- | --- | --- |
| Shell & Header (/dashboard) | dunkel | – |
| CRM-Navigation & Quick-Nav (/crm/leads) | dunkel | – |
| Command Palette (Cmd/Ctrl+K) | dunkel | – |
| Shell & Header (/dashboard) | hell | – |
| CRM-Navigation & Quick-Nav (/crm/leads) | hell | – |
| Command Palette (Cmd/Ctrl+K) | hell | – |

**Neue Verstöße gegenüber Vorher:** keine

## Zusammenfassung

- Erfasste Nachher-Screenshots: **18**
- Maximaler horizontaler Überlauf: **0 px** (Kriterium 0 px: eingehalten)
- Neue WCAG-A/AA-Verstöße (1440 px): **0**
- Hinweise zu CI-Visual-Baselines: Durch die beabsichtigte Änderung von Header (Trigger + Anzeigename/Initialen) und Sidebar (`Dashboard-CRM`, Quick-Filter, Lead-Badge statt `0`) weichen die Linux-Snapshots von `e2e/visual.spec.ts` erwartet ab und werden nach PR-Eröffnung über `update-visual-baselines.yml` erneuert.
