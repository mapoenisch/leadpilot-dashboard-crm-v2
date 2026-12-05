# Auftrag 179 – n8n-Signatur, Versionsanzeige und Demo-Umsatz

## Ausgangslage

Die versionierte n8n-Vorlage verknüpft ihren HMAC-Knoten mit einem statischen Credential-Platzhalter. Der Knoten bindet damit keinen Schlüssel aus einem Absenderregister an die übermittelte Absenderkennung. Die beiden PostgreSQL-Knoten verwenden zudem ein Parameterfeld, das ihre Knotenversion nicht liest. Die Login-Fußzeile zeigt V3.1.0, obwohl der Release-Tag v4.0.0 existiert. Das Splitscreen-Skript verwendet 6.240 € Bestands-ARR pro Kunde als Zuwachs je neuer Kundengewinnung. Das LeadPilot-Faktenblatt v1.2 nennt dafür 4.300 € ACV.

## Umsetzung und Abnahme

- [x] Die importierbare n8n-Vorlage prüft HMAC-SHA-256 über die unveränderten Request-Bytes mit dem Schlüssel des registrierten Absenders. Fehlende, fehlerhafte oder unpassende Signaturen und unbekannte Absender erreichen weder Nonce-Claim noch Ingest-RPC. Fehlende Laufzeitkonfiguration lässt die Verarbeitung geschlossen scheitern.
- [x] Der Import registriert den dokumentierten Pfad `POST /webhook/live-kpi-ingest`. Gültig signierte Events nutzen die parametrierten Nonce- und Ingest-RPCs. Das Größenlimit, die Zeitprüfung und die Statuspfade bleiben erhalten. Die README beschreibt die Secret-Konfiguration der dedizierten n8n-Instanz ohne echte Schlüssel.
- [x] Die Login-Fußzeile bezieht v4.0.0 aus der Paketversion. Vorher und nachher bei 1440, 768 und 375 px prüfen.
- [x] Die Demo-Szene nutzt je Deal 4.300 € zusätzlichen ARR und daraus berechneten MRR. Sie liefert nach dem ersten Deal 416.140 € ARR und 34.678,33 € MRR, nach dem zweiten 420.440 € ARR und 35.036,67 € MRR. Die Ausgangswerte bleiben bei 411.840 € ARR und 34.320 € MRR.

## Zieldateien und Grenzen

- `tools/n8n/live-kpi-ingest.workflow.json`, `tools/n8n/README.md`, `scripts/verifyLiveKpiContract.ts`
- `supabase/functions/__tests__/workflowIngressStructure.test.ts` für die CI-Abnahme des n8n-Workflows
- `package.json`, `package-lock.json`, `src/features/auth/pages/LoginPage.tsx`, `scripts/demoVideoLiveEvents.mjs`
- Dieser Auftrag, `docs/BUILD_LOG.md` und die Screenshot-Matrix unter `docs/screenshots/auftrag-179/`.

Die Umsetzung betrifft die Repo-Vorlage und lokale Prüfungen mit synthetischen Testdaten. Die bestehende n8n-Instanz, Edge Function, Datenbankschema und die in CLAUDE.md definierten Schutzbereiche liegen außerhalb des Auftrags. Pflichtprüfungen und unabhängiges Review folgen CLAUDE.md.
