import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  RECENT_ROUTES_STORAGE_KEY,
  clearRecentRouteIds,
  getVisibleRecentRoutes,
  isAdminRouteId,
  readRecentRouteIds,
  recordRecentRouteId,
} from '../recentRoutes';

describe('recentRoutes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('speichert besuchte Routen dedupliziert und kappt auf maximal 5 Einträge', () => {
    const routeIds = [
      's-exec',
      's-leads',
      's-deals',
      's-companies',
      's-activities',
      's-guv',
      's-deals',
    ];
    for (const id of routeIds) {
      recordRecentRouteId(id);
    }

    expect(readRecentRouteIds()).toEqual([
      's-deals',
      's-guv',
      's-activities',
      's-companies',
      's-leads',
    ]);
  });

  it('ignoriert unbekannte IDs, not-found sowie defektes JSON', () => {
    recordRecentRouteId('not-found');
    recordRecentRouteId('unbekannte-route');
    expect(readRecentRouteIds()).toEqual([]);

    window.localStorage.setItem(RECENT_ROUTES_STORAGE_KEY, '{kaputt');
    expect(readRecentRouteIds()).toEqual([]);

    window.localStorage.setItem(
      RECENT_ROUTES_STORAGE_KEY,
      JSON.stringify(['s-leads', 'ungueltig', 123, 's-leads', 's-deals']),
    );
    expect(readRecentRouteIds()).toEqual(['s-leads', 's-deals']);
  });

  it('filtert aktuelle Route und Admin-Routen ohne Admin-Rolle heraus', () => {
    const visibleNonAdmin = getVisibleRecentRoutes({
      recentIds: ['s-exec', 's-admin-audit', 's-leads', 's-admin-members'],
      currentRouteId: 's-exec',
      isAdmin: false,
    });
    expect(visibleNonAdmin.map((r) => r.id)).toEqual(['s-leads']);

    const visibleAdmin = getVisibleRecentRoutes({
      recentIds: ['s-exec', 's-admin-audit', 's-leads'],
      currentRouteId: 's-exec',
      isAdmin: true,
    });
    expect(visibleAdmin.map((r) => r.id)).toEqual(['s-admin-audit', 's-leads']);
    expect(isAdminRouteId('s-admin-audit')).toBe(true);
    expect(isAdminRouteId('s-dashboard-alarme')).toBe(false);
  });

  it('leert Verlauf und fängt Storage-Fehler still ab', () => {
    recordRecentRouteId('s-leads');
    expect(readRecentRouteIds()).toEqual(['s-leads']);

    clearRecentRouteIds();
    expect(readRecentRouteIds()).toEqual([]);

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => recordRecentRouteId('s-deals')).not.toThrow();
    setItemSpy.mockRestore();
  });
});
