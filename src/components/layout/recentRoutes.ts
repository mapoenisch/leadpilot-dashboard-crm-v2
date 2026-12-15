import { routeForViewId, type AppRouteMeta } from '@/app/routes';

export const RECENT_ROUTES_STORAGE_KEY = 'leadpilot-recent-routes';
export const RECENT_ROUTES_CHANGE_EVENT = 'leadpilot:recent-routes-changed';
export const MAX_RECENT_ROUTES = 5;

export function isAdminRouteId(routeId: string): boolean {
  return routeId.startsWith('s-admin-');
}

function isValidTrackableRouteId(routeId: unknown): routeId is string {
  return typeof routeId === 'string' && routeId !== 'not-found' && Boolean(routeForViewId[routeId]);
}

function notifyRecentRoutesChanged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event(RECENT_ROUTES_CHANGE_EVENT));
  } catch {
    // Ignoriere Umgebungen ohne CustomEvent-Dispatch.
  }
}

/** Liest bis zu fünf gültige zuletzt besuchte Route-IDs aus localStorage. */
export function readRecentRouteIds(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(RECENT_ROUTES_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const unique: string[] = [];
    for (const entry of parsed) {
      if (isValidTrackableRouteId(entry) && !unique.includes(entry)) {
        unique.push(entry);
        if (unique.length >= MAX_RECENT_ROUTES) break;
      }
    }
    return unique;
  } catch {
    // Private-Modus, ungültiges JSON oder blockiertes Storage: leer zurückgeben.
    return [];
  }
}

/** Speichert eine besuchte Route am Anfang der Liste (max. 5 Einträge, dedupliziert). */
export function recordRecentRouteId(routeId: string): string[] {
  const prev = readRecentRouteIds();
  if (!isValidTrackableRouteId(routeId)) {
    return prev;
  }
  if (prev[0] === routeId) {
    return prev;
  }

  const next = [routeId, ...prev.filter((id) => id !== routeId)].slice(0, MAX_RECENT_ROUTES);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECENT_ROUTES_STORAGE_KEY, JSON.stringify(next));
      notifyRecentRoutesChanged();
    }
  } catch {
    // Private-Modus oder Storage-Limit: Historie gilt still ohne Fehler.
  }
  return next;
}

/** Leert den Verlauf zuletzt besuchter Routen. */
export function clearRecentRouteIds(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(RECENT_ROUTES_STORAGE_KEY);
      notifyRecentRoutesChanged();
    }
  } catch {
    // Ignoriere fehlendes oder blockiertes Storage.
  }
}

/** Löst sichtbare Verlaufsrouten auf (ohne aktuelle Route und gemäß Admin-Berechtigung). */
export function getVisibleRecentRoutes(params: {
  recentIds: string[];
  currentRouteId: string;
  isAdmin: boolean;
}): AppRouteMeta[] {
  const { recentIds, currentRouteId, isAdmin } = params;
  const resolved: AppRouteMeta[] = [];

  for (const id of recentIds) {
    if (id === currentRouteId) continue;
    if (!isAdmin && isAdminRouteId(id)) continue;
    const meta = routeForViewId[id];
    if (meta) {
      resolved.push(meta);
    }
    if (resolved.length >= MAX_RECENT_ROUTES) break;
  }

  return resolved;
}
