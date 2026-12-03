# Externe Validierung exportierter Dashboards (Auftrag 175 / P17a)

Dieses Verzeichnis enthält eine Beispiel-Konfiguration und einen GitHub-Actions-Workflow für Teams, die exportierte LeadPilot-Dashboards (`.json`) in einem separaten Konfigurations-Repository versionieren möchten („Dashboard-as-Code“).

## Enthaltene Dateien

- `dashboard-validate.yml` — Beispiel-Workflow für `.github/workflows/dashboard-validate.yml` im Konfigurations-Repository (in diesem App-Repository bewusst **nicht** aktiv).
- `valid-dashboard.json` — Gültige Beispiel-Exportdatei im Vertragsformat (`leadpilot-dashboard`, `formatVersion: 1`).

## Einrichtung in einem separaten Konfigurations-Repository

1. Exportiere gewünschte Dashboards im LeadPilot Dashboard-Editor V2 als JSON-Datei und lege sie z. B. unter `dashboards/*.json` ab.
2. Kopiere `dashboard-validate.yml` nach `.github/workflows/dashboard-validate.yml` in deinem Konfigurations-Repository.
3. Passe bei Bedarf den Pfad `dashboards/*.json` sowie den `repository`-Namen der LeadPilot-App an.

## Lokale Prüfung

```bash
npx tsx scripts/validateDashboardExport.ts docs/dashboard/beispiele/*.json
```

Der Validator nutzt dieselben Prüfungen wie der In-App-Import (`parseDashboardImportV2`, `validateDashboardConfigV2` inkl. Schwellenwert-Formprüfung, Katalogprüfung sowie `validateTransformations`) und benötigt weder Netzwerkzugriff noch Secrets.

## Wichtiger Hinweis zur Rechteprüfung

> **Gültig im Git heißt nicht: darf importiert werden.**
>
> Die CLI-Validierung prüft ausschließlich Format, Schema, Katalog-Verfügbarkeit und Fachregeln. Ob eine Person eine gültige Datei tatsächlich in die App importieren darf, entscheidet beim Import weiterhin der Server anhand von Authentifizierung, Organisation und Team-Schreibrechten (P12 / Auftrag 165).
