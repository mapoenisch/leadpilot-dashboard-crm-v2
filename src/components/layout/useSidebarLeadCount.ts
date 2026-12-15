import { useContext, useEffect, useState } from 'react';
import { QueryClientContext, type QueryClient, type QueryKey } from '@tanstack/react-query';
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

function readCachedContactsTotal(
  queryClient: QueryClient,
  exactKey: QueryKey | null,
): number | null {
  if (exactKey) {
    const exactData = queryClient.getQueryData<CrmPageResult<unknown>>(exactKey);
    if (typeof exactData?.total === 'number' && Number.isFinite(exactData.total)) {
      return exactData.total;
    }
  }

  const cachedQueries = queryClient.getQueryCache().findAll({
    queryKey: crmKeys.listsOf('contacts'),
  });
  for (const query of cachedQueries) {
    const data = query.state.data as CrmPageResult<unknown> | undefined;
    if (typeof data?.total === 'number' && Number.isFinite(data.total)) {
      return data.total;
    }
  }
  return null;
}

/**
 * Liest die reale Kontaktanzahl (`total`) aus dem CRM-Query-Cache / -Service.
 * Läuft ohne `<QueryClientProvider>` oder ohne aktive Sitzung absturzfrei und
 * liefert `null`, solange kein positiver Wert vorliegt (kein statisches `0`).
 */
export function useSidebarLeadCount(override?: number | null): number | null {
  const queryClient = useContext(QueryClientContext);
  const { session, isLoading: isOrgLoading } = useOrganization();
  const orgId = session?.organizationId ?? null;
  const shouldFetch = override === undefined && Boolean(queryClient && !isOrgLoading && orgId);

  const queryKeySerialized = orgId
    ? JSON.stringify({ organizationId: orgId, page: 1, pageSize: 1, summaryCount: true })
    : null;

  const [cachedTotal, setCachedTotal] = useState<number | null>(() => {
    if (!queryClient || !orgId || override !== undefined) return null;
    const key = crmKeys.list('contacts', {
      organizationId: orgId,
      page: 1,
      pageSize: 1,
      summaryCount: true,
    });
    return readCachedContactsTotal(queryClient, key);
  });

  useEffect(() => {
    if (override !== undefined || !queryClient || !orgId || !queryKeySerialized) {
      setCachedTotal(null);
      return;
    }

    let cancelled = false;
    const exactKey = crmKeys.list('contacts', {
      organizationId: orgId,
      page: 1,
      pageSize: 1,
      summaryCount: true,
    });

    const syncFromCache = () => {
      if (cancelled) return;
      setCachedTotal(readCachedContactsTotal(queryClient, exactKey));
    };

    syncFromCache();
    const unsubscribe = queryClient.getQueryCache().subscribe(() => {
      syncFromCache();
    });

    if (shouldFetch && isSupabaseConfigured) {
      void queryClient
        .ensureQueryData({
          queryKey: exactKey,
          queryFn: () => fetchCrmList({ resource: 'contacts', page: 1, pageSize: 1 }),
          staleTime: 60_000,
        })
        .then(() => {
          syncFromCache();
        })
        .catch(() => {
          // Offline / fehlende Sitzung: Badge bleibt sauber ausgeblendet.
        });
    }

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [override, queryClient, orgId, queryKeySerialized, shouldFetch]);

  if (override !== undefined) {
    return normalizePositiveCount(override);
  }
  if (!queryClient || !orgId) {
    return null;
  }
  return normalizePositiveCount(cachedTotal);
}
