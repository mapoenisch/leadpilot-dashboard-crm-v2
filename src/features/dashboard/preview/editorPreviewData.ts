// Auftrag 074 (Dashboard Teilauftrag 5): feste Testdaten je Katalogeintrag als `TileData` für die
// Vorschau des Arbeitsbereichs. Alle Werte sind erfunden und stammen aus keiner Datenquelle; sie
// dürfen nicht als Kennzahlen des Unternehmens gelesen werden. Übersichten nutzen die vorhandenen
// statischen Stammdaten (Roadmap, Team/HR, seit Auftrag 078 Meilensteine). Passt als `useData` für `LazyDashboardTile`.
// Auftrag 076: Kombinationen rechnen mit erfundenen Operanden über `computeCombination`, also
// denselben Rechenweg wie die echte Kachel; der CAC-Aufschlag zeigt absichtlich „Nenner 0“.
import { getCatalogEntry, isActiveEntry, type ActiveCatalogEntry } from '../model/dashboardCatalog';
import type { DashboardFilters, DashboardTileConfig } from '../model/dashboardConfig';
import { resolveEffectiveFilter } from '../model/dashboardFilters';
import { getScopeForLayer, type TileData, type TileTimeSeriesData } from '../data/dashboardData';
import { resolveBaseline } from '../data/resolveBaseline';
import { resolveCombination } from '../data/resolveCombination';
import type { TileDataHook } from '../components/LazyDashboardTile';
import { SAMPLE_SERIES, SAMPLE_SHARES, SAMPLE_STAGES } from './previewSampleData';
import { withPreviewTimeSeriesExtras } from './previewTimeSeriesExtras';

export const EDITOR_PREVIEW_NOTICE = 'Referenz- & Beispielwerte · Editor-Vorschau';

const EXAMPLE_VALUES_BY_ID: Record<string, number> = {
  'crm.pipeline_wert': 485000,
  'crm.pipeline_gewichtet': 218000,
  'crm.deals_offen': 28,
  'crm.abschlussrate': 24.5,
  'crm.win_rate': 24.5,
  'crm.zykluszeit': 34,
  'crm.deal_groesse': 17300,
  'live.pipeline_coverage': 3.8,
  'live.pipeline_leads': 420,
  'live.pipeline_mql': 165,
  'live.pipeline_sql': 68,
  'live.pipeline_offers': 29,
  'live.pipeline_won': 11,
};

function exampleValueFor(entry: ActiveCatalogEntry): number {
  const mapped = EXAMPLE_VALUES_BY_ID[entry.id];
  if (mapped !== undefined) return mapped;
  if (entry.shape === 'verhaeltnis') return 4.2;
  if (entry.unit === 'EUR') return 42500;
  if (entry.unit === '%') return 24.5;
  if (entry.unit === 'Tage') return 32;
  return 38;
}

function seriesFor(entry: ActiveCatalogEntry) {
  switch (entry.shape) {
    case 'kategorien':
      return SAMPLE_STAGES;
    case 'anteile':
      return SAMPLE_SHARES;
    case 'zeitreihe':
      return SAMPLE_SERIES;
    default:
      return [{ label: entry.name, value: exampleValueFor(entry) }];
  }
}

function timeSeriesFor(entry: ActiveCatalogEntry): TileTimeSeriesData {
  if (entry.source.layer === 'crm') {
    const points = [
      {
        at: '2026-08-24T00:00:00+02:00',
        value: null,
        status: 'vor_historienbeginn' as const,
        measuredAt: null,
      },
      {
        at: '2026-08-31T00:00:00+02:00',
        value: null,
        status: 'vor_historienbeginn' as const,
        measuredAt: null,
      },
      {
        at: '2026-09-07T00:00:00+02:00',
        value: null,
        status: 'vor_historienbeginn' as const,
        measuredAt: null,
      },
      {
        at: '2026-09-14T00:00:00+02:00',
        value: null,
        status: 'vor_historienbeginn' as const,
        measuredAt: null,
      },
      { at: '2026-09-21T00:00:00+02:00', value: 8, status: 'belegt' as const, measuredAt: null },
      { at: '2026-09-28T00:00:00+02:00', value: 12, status: 'belegt' as const, measuredAt: null },
      { at: '2026-10-05T00:00:00+02:00', value: 15, status: 'belegt' as const, measuredAt: null },
      { at: '2026-10-12T00:00:00+02:00', value: 11, status: 'belegt' as const, measuredAt: null },
      { at: '2026-10-19T00:00:00+02:00', value: 19, status: 'belegt' as const, measuredAt: null },
      { at: '2026-10-26T00:00:00+01:00', value: 14, status: 'belegt' as const, measuredAt: null },
      { at: '2026-11-02T00:00:00+01:00', value: 22, status: 'belegt' as const, measuredAt: null },
      { at: '2026-11-09T00:00:00+01:00', value: 18, status: 'belegt' as const, measuredAt: null },
    ];
    return {
      source: 'deal_stage_events',
      resolution: 'woche',
      from: '2026-08-24T00:00:00+02:00',
      to: '2026-11-16T00:00:00+01:00',
      historyStartAt: '2026-09-21T00:00:00+02:00',
      points,
      pipelineBasis: 'aktuelle_pipeline_des_deals',
      generatedAt: '2026-11-16T10:00:00+01:00',
    };
  }

  const points = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    const at = `2026-11-15T${hour}:00:00+01:00`;
    if (i === 6 || i === 7) {
      return { at, value: null, status: 'luecke' as const, measuredAt: null };
    }
    const val = 40 + Math.round(Math.sin(i / 3) * 15 + i * 0.8);
    return {
      at,
      value: val,
      status: 'belegt' as const,
      measuredAt: `2026-11-15T${hour}:45:00+01:00`,
    };
  });

  return {
    source: 'live_kpi_events',
    resolution: 'stunde',
    from: '2026-11-15T00:00:00+01:00',
    to: '2026-11-16T00:00:00+01:00',
    historyStartAt: '2026-11-01T00:00:00+01:00',
    points,
    generatedAt: '2026-11-16T10:00:00+01:00',
  };
}

export function resolveEditorPreviewData(
  tile: DashboardTileConfig,
  filters?: DashboardFilters,
  options?: { enabled?: boolean },
): TileData {
  const catalogEntry = getCatalogEntry(tile.catalogId);
  if (!catalogEntry || !isActiveEntry(catalogEntry)) {
    return {
      catalogId: tile.catalogId,
      state: 'nicht_verfuegbar',
      reason: catalogEntry ? 'katalog_inaktiv' : 'katalog_unbekannt',
      message: 'Diese Kennzahl ist nicht verfügbar.',
    };
  }
  const ready = options?.enabled === true;
  const effectiveFilter = resolveEffectiveFilter(tile, catalogEntry, filters);
  const base = {
    catalogId: catalogEntry.id,
    overview: null,
    unit: catalogEntry.unit,
    timeBasis: catalogEntry.timeBasis,
    asOf: null,
    origin: {
      layer: catalogEntry.source.layer,
      module: 'Beispielwert · Vorschau',
      exportName: '–',
    },
    scope: getScopeForLayer(catalogEntry.source.layer),
    effectiveFilter,
  };
  if (tile.tileId === 'preview_tile_keine_daten') {
    return { ...base, state: 'keine_daten', value: null, series: null };
  }
  if (tile.tileId === 'preview_tile_nicht_bewertet') {
    const val =
      catalogEntry.source.layer === 'baseline'
        ? (resolveBaseline(catalogEntry, effectiveFilter).value ?? exampleValueFor(catalogEntry))
        : exampleValueFor(catalogEntry);
    return {
      ...base,
      state: 'veraltet',
      value: val,
      series: [{ label: catalogEntry.name, value: val }],
      asOf: '2026-11-10T12:00:00Z',
    };
  }
  if (!ready) {
    return { ...base, state: 'laden', value: null, series: null };
  }
  if (catalogEntry.source.layer === 'baseline') {
    return resolveBaseline(catalogEntry, effectiveFilter);
  }
  if (catalogEntry.source.layer === 'kombination') {
    return resolveCombination(catalogEntry, effectiveFilter);
  }
  if (catalogEntry.history.kind === 'ereignisse') {
    const timeSeries = timeSeriesFor(catalogEntry);
    const belegtPoints = timeSeries.points.filter((p) => p.status === 'belegt' && p.value !== null);
    const series = belegtPoints.map((p) => ({
      label: p.at.slice(11, 16) || p.at.slice(0, 10),
      value: p.value as number,
    }));
    const lastPoint = belegtPoints[belegtPoints.length - 1];
    return withPreviewTimeSeriesExtras(tile, catalogEntry, {
      ...base,
      state: 'bereit',
      value: lastPoint ? lastPoint.value : null,
      series,
      timeSeries,
      overview: null,
    });
  }
  if (catalogEntry.shape === 'uebersicht' && catalogEntry.id === 'uebersicht.live_aktivitaet') {
    return {
      ...base,
      state: 'bereit',
      value: null,
      series: null,
      overview: { kind: 'live_aktivitaet', data: [] },
    };
  }
  const series = seriesFor(catalogEntry);
  return {
    ...base,
    state: 'bereit',
    value: series && series.length === 1 ? (series[0]?.value ?? null) : null,
    series,
    overview: null,
  };
}

export const useEditorPreviewData: TileDataHook = resolveEditorPreviewData;
