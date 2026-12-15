# Typo-Skala (Auftrag 182 / Welle 3)

Verbindliche Zuordnung der Schriftgrößen. Quelle der Tokens: `src/styles/global.css`
(`--text-*`), Tailwind-Mapping in `tailwind.config.js`, Guard: `npm run lint:type-scale`
(`scripts/checkTypeScale.mjs`).

## Benannte Stufen

| Slot | Token | Wert | Verwendung |
|---|---|---|---|
| `text-badge` | `--text-badge` | 11 px | Badges, Eyebrows, Chips |
| `text-meta` | `--text-meta` | 12 px | Meta-/Standzeilen (Mindestlesbarkeit) |
| `text-body-sm` | `--text-body-sm` | 13 px | dichteste Fließtext-Stufe |
| `text-sm` | Tailwind-Default | 14 px | Formulare, Tabellen |
| `text-body` | `--text-body` | 15 px | Fließtext, Kacheltitel |
| `text-dash-title` | `--text-title` | 18 px | Abschnittstitel |
| `text-kpi-tile` | `--text-kpi-tile` | 20 px | KPI-Kacheltitel |
| `text-kpi` | `--text-kpi` | 24 px | Standard-KPI-Zahl |
| `text-kpi-hero` | `--text-kpi-hero` | 32 px | Hauptkennzahl |

## Mapping der bisherigen arbitrigen Werte

| Ist | Slot | Begründung |
|---|---|---|
| 9,5–11,5 px | `text-badge` | kleinste Stufe; 11 px ist die Untergrenze für Badges |
| 12 / 12,5 px | `text-meta` | Meta-Größe, 12 px Mindestlesbarkeit |
| 13 / 13,5 px | `text-body-sm` | dichtester Fließtext |
| 14 px | `text-sm` | Tailwind-Default, exakt |
| 14,5 / 15 / 16 px | `text-body` | Fließtext-Band |
| 17 / 19 px | `text-dash-title` | nächstliegende Titelstufe |
| 18 px | `text-dash-title` | exakt |
| 20 / 22 px | `text-kpi-tile` | Kacheltitel |
| 24 / 26 / 28 px | `text-kpi` | KPI-Zahl |
| 32 / 44 px | `text-kpi-hero` | Hauptkennzahl |

## Regeln

1. Neue Schriftgrößen nur über einen Slot aus der Tabelle – `text-[Npx]` ist verboten (Guard).
2. Ausnahme nur mit Begründung: Code-Kommentar **und** Eintrag in `scripts/typeScaleBaseline.json`.
3. `leading-*` darf weiterhin explizit gesetzt werden; der Slot liefert nur die Größe.
4. Schutzbereich `src/features/resources/**` wird nicht migriert und bleibt in der Baseline stehen.
