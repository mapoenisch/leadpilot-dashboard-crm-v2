// Auftrag 159 (P10a): kontrollierbarer Live-Zustand für die Vorschau und den Screenshot-Harness.
// Simuliert ausschließlich die Anzeige (verbunden, offline, nicht konfiguriert); es werden keine
// Daten eingespeist und keine echte Verbindung aufgebaut.
import type { LiveKpiSnapshot } from '@/services/liveKpi/liveKpiReadAdapter';
import type { LiveKpiFeedConnectionState } from '@/services/liveKpi/liveKpiReadAdapter';
import { LIVE_KPI_DEFINITIONS } from '@/services/liveKpi/liveKpiDefinitions';
import type { LiveKpiStreamState, LiveKpiStreamStore } from '@/services/liveKpi/liveKpiStreamStore';
import { getCatalogEntry, isActiveEntry } from '../model/dashboardCatalog';
import { resolveBaseline } from '../data/resolveBaseline';

export type PreviewLiveScenario = 'verbunden' | 'offline' | 'nicht_konfiguriert';

const PREVIEW_LIVE_FALLBACK: Record<string, number> = {
  pipeline_coverage: 3.8,
  arr_direct: 420000,
  arr_partner: 280000,
  arr_outbound: 195000,
  arr_other: 65000,
  pipeline_leads: 420,
  pipeline_mql: 165,
  pipeline_sql: 68,
  pipeline_offers: 29,
  pipeline_won: 11,
};

function previewLiveValueFor(kpiId: string, format: 'currency' | 'ratio' | 'count'): number {
  const baselineId = kpiId === 'arr' || kpiId === 'mrr' ? `baseline.${kpiId}` : null;
  if (baselineId) {
    const entry = getCatalogEntry(baselineId);
    if (entry && isActiveEntry(entry)) {
      const resolved = resolveBaseline(entry, { mode: 'dashboard', period: null, pipeline: null });
      if (resolved.state === 'bereit' && resolved.value !== null) return resolved.value;
    }
  }
  if (PREVIEW_LIVE_FALLBACK[kpiId] !== undefined) return PREVIEW_LIVE_FALLBACK[kpiId];
  return format === 'ratio' ? 3.8 : format === 'count' ? 24 : 250000;
}

export function parsePreviewLiveScenario(value: string | null): PreviewLiveScenario {
  if (value === 'offline') return 'offline';
  if (value === 'unconfigured' || value === 'nicht_konfiguriert') return 'nicht_konfiguriert';
  return 'verbunden';
}

export function createPreviewLiveStore(
  scenario: PreviewLiveScenario,
  now: Date = new Date(),
): LiveKpiStreamStore {
  const occurredAt = new Date(now.getTime() - 2 * 60 * 1000).toISOString();
  const states = new Map<string, LiveKpiStreamState>();
  const feedState: LiveKpiFeedConnectionState =
    scenario === 'verbunden' ? 'live' : scenario === 'offline' ? 'offline' : 'offline';
  const listeners = new Set<() => void>();

  for (const definition of LIVE_KPI_DEFINITIONS) {
    const snapshot: LiveKpiSnapshot = {
      id: `preview-${definition.id}`,
      kpiId: definition.id,
      value: previewLiveValueFor(definition.id, definition.format),
      unit: definition.unit,
      occurredAt,
      qualityStatus: 'valid',
      sourceSystem: 'preview',
      ingestedAt: occurredAt,
    };
    states.set(definition.id, {
      snapshot: scenario === 'nicht_konfiguriert' ? null : snapshot,
      history: Object.freeze([]),
      status:
        scenario === 'nicht_konfiguriert'
          ? 'unconfigured'
          : scenario === 'offline'
            ? 'offline'
            : 'live',
      error: null,
    });
  }

  const emptyState: LiveKpiStreamState = {
    snapshot: null,
    history: Object.freeze([]),
    status: scenario === 'nicht_konfiguriert' ? 'unconfigured' : 'loading',
    error: null,
  };

  return {
    acquire: () => () => {},
    getState: (kpiId) => states.get(kpiId) ?? emptyState,
    getSnapshot: (kpiId) => states.get(kpiId) ?? emptyState,
    getServerSnapshot: () => emptyState,
    getEntryVersion: (kpiId) => (states.has(kpiId) ? 1 : 0),
    getFeedConnectionState: () => feedState,
    subscribeFeedConnection: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    subscribe: () => () => {},
    refresh: async () => {},
    reset: () => {},
  };
}
