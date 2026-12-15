import { useContext, useEffect, useState } from 'react';
import {
  QueryClientContext,
  QueryObserver,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { useOrganization } from '@/auth/organizationContext';
import { fetchCrmList, type CrmPageResult } from '@/services/crm/crmListService';
import { isSupabaseConfigured } from '@/services/db/supabaseClient';
import { crmKeys } from '@/services/query/queryKeys';

function normalizePositiveCount(value: number | null | undefined): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return null;
  }
  return value;
}

/**
 * Eine Kontaktliste ohne Suche/Filter hat als `total` die ungefilterte
 * Gesamtzahl. Gefilterte oder durchsuchte Listen dürfen den Badge nicht
 * speisen, sonst zeigt er eine Teilmenge als Gesamtbestand.
 */
function isUnfilteredContactsListKey(queryKey: QueryKey): boolean {
  if (!Array.isArray(queryKey) || queryKey[1] !== 'list' || queryKey[2] !== 'contacts') {
    return false;
  }
  const params = queryKey[3];
  if (!params || typeof params !== 'object') return true;
  const { q, filters } = params as { q?: unknown; filters?: unknown };
  if (typeof q === 'string' && q.trim().length > 0) return false;
  if (filters && typeof filters === 'object' && Object.keys(filters).length > 0) return false;
  return true;
}

/**
 * Nimmt den frischsten zwischengespeicherten Gesamtwert aller ungefilterten
 * Kontaktlisten. So überschreibt eine neu geladene CRM-Liste den älteren
 * Summary-Wert, statt dauerhaft hinter ihm zurückzubleiben.
 */
function readCachedContactsTotal(queryClient: QueryClient): number | null {
  const cachedQueries = queryClient.getQueryCache().findAll({
    queryKey: crmKeys.listsOf('contacts'),
  });

  let freshest: { total: number; updatedAt: number } | null = null;
  for (const query of cachedQueries) {
    if (!isUnfilteredContactsListKey(query.queryKey)) continue;
    const data = query.state.data as CrmPageResult<unknown> | undefined;
    if (typeof data?.total !== 'number' || !Number.isFinite(data.total)) continue;
    const updatedAt = query.state.dataUpdatedAt ?? 0;
    if (!freshest || updatedAt >= freshest.updatedAt) {
      freshest = { total: data.total, updatedAt };
    }
  }
  return freshest ? freshest.total : null;
}

/**
 * Liest die reale Kontaktanzahl (`total`) aus dem CRM-Query-Cache / -Service.
 * Der Summary-Query wird aktiv beobachtet, damit TanStack Query ihn bei Fokus,
 * Reconnect und Invalidierung neu lädt. Läuft ohne `<QueryClientProvider>`
 * oder ohne aktive Sitzung absturzfrei und liefert `null`, solange kein
 * positiver Wert vorliegt (kein statisches `0`).
 */
export function useSidebarLeadCount(override?: number | null): number | null {
  const queryClient = useContext(QueryClientContext);
  const { session, isLoading: isOrgLoading } = useOrganization();
  const orgId = session?.organizationId ?? null;
  const shouldFetch = override === undefined && Boolean(queryClient && !isOrgLoading && orgId);

  const [cachedTotal, setCachedTotal] = useState<number | null>(() => {
    if (!queryClient || !orgId || override !== undefined) return null;
    return readCachedContactsTotal(queryClient);
  });

  useEffect(() => {
    if (override !== undefined || !queryClient || !orgId) {
      setCachedTotal(null);
      return;
    }

    let cancelled = false;
    const syncFromCache = () => {
      if (cancelled) return;
      setCachedTotal(readCachedContactsTotal(queryClient));
    };

    syncFromCache();
    const unsubscribeCache = queryClient.getQueryCache().subscribe(syncFromCache);

    let unsubscribeObserver: (() => void) | undefined;
    if (shouldFetch && isSupabaseConfigured) {
      const observer = new QueryObserver<CrmPageResult<unknown>>(queryClient, {
        queryKey: crmKeys.list('contacts', {
          organizationId: orgId,
          page: 1,
          pageSize: 1,
          summaryCount: true,
        }),
        queryFn: () => fetchCrmList({ resource: 'contacts', page: 1, pageSize: 1 }),
        staleTime: 60_000,
      });
      unsubscribeObserver = observer.subscribe(syncFromCache);
    }

    return () => {
      cancelled = true;
      unsubscribeObserver?.();
      unsubscribeCache();
    };
  }, [override, queryClient, orgId, shouldFetch]);

  if (override !== undefined) {
    return normalizePositiveCount(override);
  }
  if (!queryClient || !orgId) {
    return null;
  }
  return normalizePositiveCount(cachedTotal);
}
