# LeadPilot Dashboard-CRM

LeadPilot Dashboard-CRM ist ein React-basiertes Echtzeit-Dashboard fuer das fiktive Unternehmen LeadPilot. Es verbindet CRM-Ansichten, Organisationsverwaltung, Systemdiagnose und eine reproduzierbare Simulationsumgebung.

> Die kleingeschriebene Datei `readme.md` im Projektstamm gehoert zum separaten Design-Skill. Diese `README.md` dokumentiert ausschliesslich die Anwendung und ihren Entwicklungsablauf.

## Technischer Stand

- React 18, TypeScript, Vite und Tailwind CSS
- Supabase fuer Authentifizierung, Mandantentrennung und Datenzugriff
- Vitest, Playwright, pgTAP und Deno fuer die Verifikation
- Letzter veröffentlichter Stand: [v3.1.0](docs/releases/V3.1.0.md)
- Nächster Release: [v4.0.0 mit Dashboard-Editor V2](docs/releases/V4.0.0.md)

Die verbindliche Architektur und der aktuelle Umsetzungsstand stehen in [ARCHITECTURE_DECISIONS.md](ARCHITECTURE_DECISIONS.md), [BUILD_PLAN.md](BUILD_PLAN.md) und [docs/BUILD_LOG.md](docs/BUILD_LOG.md).

## Dashboard-Editor V2

Im neuen Editor lassen sich persönliche Dashboards und Team-Dashboards aus Vorlagen oder aus einzelnen Kacheln zusammenstellen. Dazu kommen Zeitreihen und Zeitvergleiche, Versionshistorie mit Wiederherstellung sowie Schwellenwerte und In-App-Alarme.

Die Umstellung erfolgt je Organisation. Sie beginnt mit einer Test-Organisation, danach folgen ausgewählte Organisationen und zuletzt alle aktiven Organisationen. Der alte Editor bleibt als Rückweg verfügbar. Migrationen, Schalter und Stufenprotokoll stehen in der [Rollout-Anleitung](docs/dashboard/UMSTELLUNG_P16.md) und der [P16-Gesamtabnahme](docs/dashboard/GESAMTABNAHME_P16.md).

## Voraussetzungen

- Node.js 22.18 bis kleiner als 23
- npm 10 oder neuer
- Docker und die Supabase CLI fuer Datenbank- und E2E-Tests

Zugangsdaten und lokale Konfiguration gehoeren ausschliesslich in eine nicht versionierte `.env`-Datei. Keine Secrets, API-Schluessel oder Testpasswoerter committen.

## Lokal starten

```bash
npm install
npm run dev
```

Der Entwicklungsserver wird von Vite bereitgestellt. Fuer Funktionen mit Datenbankzugriff muss der lokale Supabase-Stack laufen. Die CI-nahe Einrichtung ist in [docs/operations/ci-e2e-backend.md](docs/operations/ci-e2e-backend.md) beschrieben.

## Qualitaetspruefungen

Vor einem Merge mindestens diese Befehle ausfuehren:

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm run verify
npm test
npm run build
deno test --allow-env --allow-net --allow-read supabase/functions/
npx supabase test db
npm run verify:migrations   # leere DB + Upgrade v2.2.0, lokales Supabase noetig
npm run verify:licenses
```

UI-Aenderungen werden zusaetzlich mit Playwright und der passenden Screenshot-Matrix in `docs/screenshots/` geprueft. Screenshots bleiben lokal; nur ihre textuelle Nachweismatrix wird versioniert.

## Sicherheits- und Datenmodell

- Mandantentrennung und Rollenrechte werden in Supabase per RLS durchgesetzt.
- Der Browser besitzt keinen schreibenden Audit-RPC. Audit-Ereignisse fuer Mitgliederverwaltung entstehen ausschliesslich durch einen Datenbank-Trigger.
- Der Audit-Lesepfad verwendet eine explizite Spaltenliste und gibt keine E-Mail-, IP- oder Secret-Felder aus.
- Die Simulations-Engine unter `src/simulation/` ist ein Schutzbereich und wird nur auf ausdruecklichen Auftrag veraendert.

## Arbeitsablauf

1. Den konkreten Auftrag unter `docs/auftraege/` lesen.
2. Ausschliesslich dessen Ziel-Dateien bearbeiten und Schutzbereiche pruefen.
3. Alle relevanten Gates ausfuehren und Ergebnis im [Build-Log](docs/BUILD_LOG.md) festhalten.
4. Einen PR je Auftrag oeffnen. Ein unabhaengiger Pruefer (Codex auf GitHub, ersatzweise `/<agent> review`) prueft; die Freigabe braucht keine offenen Befunde, gruene Pflicht-Checks und geloeste Review-Konversationen.
5. Merge und Release erfolgen durch den Projektinhaber.

Verbindlich ist [CLAUDE.md](CLAUDE.md), Abschnitt 4. Mitwirken: siehe [CONTRIBUTING.md](CONTRIBUTING.md).

Der Netlify-Deploy erfolgt manuell. Ein GitHub-Tag markiert den Release-Commit. Der Betrieb auf Supabase und die Aktivierung des Editors folgen der Rollout-Anleitung.

## Release-Build

`npm run build:production` ist der **einzige veröffentlichungsfähige Build**. Er erzwingt über `scripts/checkProductionConfig.mjs` vorab eine vollständige Validierung aller Produktionsumgebungsvariablen (`VITE_SUPABASE_URL` mit `https`, gültiger `anon`-Schlüssel, keine Platzhalter, keine vertraulichen `service_role`-Schlüssel) und bricht bei Fehlern fail-closed mit Exit-Code 1 ab.

Für manuelle Deployments (z. B. Netlify Drag-and-Drop) darf ausschließlich das durch `npm run build:production` erzeugte `dist/`-Verzeichnis verwendet werden. Der reguläre Befehl `npm run build` dient ausschließlich lokalen Tests und CI-Vorschauen.

## Betrieb

Konfiguration, Free-Tier-Grenzen, Backup, Rollout und Smoke-Test stehen im
[Betriebs-Runbook](docs/operations/v2.3.0-runbook.md) (Stand v2.3.0), der getestete Rückweg für den damaligen Release in
[docs/operations/v2.3.0-rollback.md](docs/operations/v2.3.0-rollback.md). Ein Produktivbuild
läuft nur über `npm run build:production`; er bricht ohne gültige Supabase-Werte ab.

## Lizenz

Proprietär: **All Rights Reserved.** Copyright (c) 2026 Marc Pönisch. Ohne ausdrückliche
schriftliche Erlaubnis ist keine Vervielfältigung, Veränderung, Weitergabe, Veröffentlichung
oder kommerzielle Nutzung gestattet. Der vollständige Text steht in [LICENSE](LICENSE).
Lizenzen von Drittanbieter-Abhängigkeiten bleiben unberührt; `npm run verify:licenses` prüft sie.

## Weitere Dokumentation

- [Architekturentscheidungen](ARCHITECTURE_DECISIONS.md)
- [Bauplan](BUILD_PLAN.md)
- [Build-Log](docs/BUILD_LOG.md)
- [Auftraege](docs/auftraege/)
- [Betriebsdokumentation fuer CI und E2E](docs/operations/ci-e2e-backend.md)
- [Betriebs-Runbook](docs/operations/v2.3.0-runbook.md)
- [Beitragen](CONTRIBUTING.md) · [Sicherheit](SECURITY.md) · [Verhaltenskodex](CODE_OF_CONDUCT.md) · [Barrierefreiheit](ACCESSIBILITY.md)
