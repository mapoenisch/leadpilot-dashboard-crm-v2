# Auftrag 176: Offene CodeQL-Security-Alarme #3, #4 und #5 beheben

**Stand:** 03.12.2026  
**Basis:** `origin/main` (`f0cd054c`)  
**Branch:** `auftrag-176-codeql-security`  
**Builder:** Antigravity  
**Prüfer:** Codex auf GitHub (oder unabhängiger Prüfer nach `CLAUDE.md` §4.1)  
**Merge:** nur Marc  

**Freigabe Marc (03.12.2026):** Ausdrückliche Freigabe zum Anlegen und Umsetzen dieses Auftrags inklusive Änderung an `src/simulation/systemContext.ts` (Schutzbereich nach `CLAUDE.md` §6). Keine neuen npm-Abhängigkeiten.

---

## 1. Befund (geprüft am 03.12.2026)

- **Dependabot-Alarme (`state=open`):** 0 (`npm audit` lokal ebenfalls 0).
- **Secret-Scanning-Alarme (`state=open`):** 0.
- **CodeQL Code-Scanning (`state=open`):** 3 offene Alarme (`high`):

| Alarm | Regel | Datei | Problem |
| --- | --- | --- | --- |
| #5 | `js/biased-cryptographic-random` | `src/simulation/systemContext.ts:27` | `cryptoInt() % 900000` erzeugt Modulo-Bias auf kryptografisch sicherem Zufallswert. |
| #4 | `js/incomplete-sanitization` | `src/features/recht/pages/ShareholdersPage.tsx:15` | `.replace('%', '')` ersetzt nur das erste Vorkommen von `%`. |
| #3 | `js/incomplete-sanitization` | `src/features/crm/pages/__tests__/LeadsPage.provenance.ui.vitest.tsx:87` | `.replace(/\./g, '\\.')` escaped keine Backslashes (und keine weiteren RegExp-Metazeichen) vor `new RegExp(...)`. |

---

## 2. Ziel-Dateien

Ausschließlich diese Dateien dürfen geändert werden:

- `docs/auftraege/ANTIGRAVITY_AUFTRAG_176_CODEQL_SECURITY.md` (dieser Auftrag)
- `src/simulation/systemContext.ts` (einzige Schutzbereichs-Datei, ausdrücklich freigegeben)
- `src/features/recht/pages/ShareholdersPage.tsx`
- `src/features/crm/pages/__tests__/LeadsPage.provenance.ui.vitest.tsx`
- `docs/BUILD_LOG.md`

---

## 3. Tasks

- [x] **T1 (`src/simulation/systemContext.ts`):** `newRunSeed()` ohne Modulo-Bias auf `cryptoInt()` umsetzen (Rejection Sampling auf `0x100000000` mit größtem Vielfachen von `900000` und Berechnung ohne `%`-Operator auf dem `getRandomValues`-Wert), sodass der Wertebereich `100000..999999` gleichverteilt bleibt.
- [x] **T2 (`src/features/recht/pages/ShareholdersPage.tsx`):** In `prozent()` alle Vorkommen von `%` (und `,`) global ersetzen (`replace(/%/g, '').replace(/,/g, '.')`).
- [x] **T3 (`src/features/crm/pages/__tests__/LeadsPage.provenance.ui.vitest.tsx`):** `expectedDay` mit vollständigem RegExp-Escaping (`/[.*+?^${}()|[\]\\]/g`) für `new RegExp(...)` absichern.
- [x] **T4 (Verifikation & Doku):** `npx tsc --noEmit`, `npm run lint`, `npm run format:check`, `npm test`, `npm run verify`, `npm run verify:quality-budget` und `npm run build` grün fahren; Schutzbereichs-Diff gegen `origin/main` prüfen (nur `src/simulation/systemContext.ts` betroffen); Builder-Eintrag in `docs/BUILD_LOG.md` ergänzen.
