/**
 * CLI-Validierung exportierter LeadPilot-Dashboards (Auftrag 175 / P17a).
 * Aufruf: npx tsx scripts/validateDashboardExport.ts <datei.json ...>
 *
 * Nutzt dieselbe Prüfpipeline wie der In-App-Import (Exportformat,
 * Formatversion, validateDashboardConfigV2 inkl. Schwellenwert-Formprüfung,
 * Katalogprüfung sowie Transformations-Formprüfung).
 * Keine Netzwerkzugriffe, keine Secrets.
 */

import fs from 'node:fs';
import { parseDashboardImportV2 } from '../src/features/dashboard/model/dashboardExchangeV2';
import { getCatalogEntry } from '../src/features/dashboard/model/dashboardCatalog';
import { validateTransformations } from '../src/features/dashboard/model/transformations/validateTransformations';

const CLI_SESSION = {
  ownerUserId: 'cli-validator',
  organizationId: 'cli-validator',
  scope: 'personal' as const,
};

function validateFile(filePath: string): { ok: boolean; message: string } {
  let content: string;
  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, message: `Datei konnte nicht gelesen werden (${msg})` };
  }

  const parsed = parseDashboardImportV2(content, CLI_SESSION);
  if (!parsed.ok) {
    return { ok: false, message: parsed.grund };
  }

  for (let i = 0; i < parsed.config.tiles.length; i++) {
    const tile = parsed.config.tiles[i];
    const transformations = tile.query?.transformations;
    if (transformations !== undefined) {
      if (!Array.isArray(transformations)) {
        return {
          ok: false,
          message: `tiles[${i}].query.transformations: Transformationen müssen ein Array sein.`,
        };
      }
      const entry = getCatalogEntry(tile.catalogId);
      const unit = entry && 'unit' in entry ? entry.unit : undefined;
      const tRes = validateTransformations(transformations, unit, entry);
      if (!tRes.ok) {
        const idxSuffix = tRes.index !== undefined ? `[${tRes.index}]` : '';
        return {
          ok: false,
          message: `tiles[${i}].query.transformations${idxSuffix}: ${tRes.grund}`,
        };
      }
    }
  }

  return { ok: true, message: 'gültig' };
}

function main(): void {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error('Verwendung: npx tsx scripts/validateDashboardExport.ts <datei.json ...>');
    process.exit(1);
  }

  let hasError = false;
  for (const filePath of files) {
    const result = validateFile(filePath);
    if (result.ok) {
      console.log(`${filePath}: gültig`);
    } else {
      console.error(`${filePath}: ungültig (${result.message})`);
      hasError = true;
    }
  }

  process.exit(hasError ? 1 : 0);
}

main();
