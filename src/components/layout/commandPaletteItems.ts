import { APP_ROUTES, routeForViewId, type AppRouteMeta } from '@/app/routes';
import { getVisibleRecentRoutes, isAdminRouteId } from './recentRoutes';

export type CommandPaletteTheme = 'dark' | 'light';

export interface CommandPaletteItem {
  id: string;
  section: 'recent' | 'quick' | 'route' | 'action';
  title: string;
  subtitle: string;
  categoryLabel: string;
  path?: string;
  actionId?: 'toggle-theme';
  iconKey: 'history' | 'route' | 'kiosk' | 'theme' | 'alarm' | 'zap';
  keywords: string[];
}

export interface CommandPaletteGroup {
  id: string;
  label: string;
  items: CommandPaletteItem[];
}

const DAILY_QUICK_ROUTE_IDS = [
  's-exec',
  's-leads',
  's-deals',
  's-live-simulation',
  's-dashboard-alarme',
] as const;

const ROUTE_KEYWORDS: Record<string, string[]> = {
  's-exec': ['start', 'home', 'cockpit', 'uebersicht', 'kpi'],
  's-leads': ['kontakte', 'crm', 'lead', 'prospects'],
  's-deals': ['pipeline', 'kanban', 'verkauf', 'umsatz'],
  's-companies': ['firmen', 'accounts', 'b2b'],
  's-activities': ['aufgaben', 'calls', 'notizen', 'termine'],
  's-live-simulation': ['live', 'simulation', 'stream', 'echtzeit'],
  's-guv': ['pnl', 'p&l', 'guv', 'finanzen'],
  's-dashboard-alarme': ['alarme', 'schwellen', 'warnungen', 'alerts'],
  's-admin-members': ['mitglieder', 'benutzer', 'rollen', 'einladen'],
  's-admin-teams': ['teams', 'gruppen'],
  's-admin-audit': ['audit', 'protokoll', 'sicherheit'],
  's-admin-health': ['health', 'diagnose', 'system', 'status'],
  's-admin-alarms': ['alarme', 'admin'],
  's-admin-rollout': ['umstellung', 'rollout', 'export'],
  's-kampagne-internal': ['materialien', 'decks', 'dateien', 'ressourcen'],
};

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .trim();
}

function createKioskItem(): CommandPaletteItem {
  return {
    id: 'route:kiosk',
    section: 'quick',
    title: 'Dashboard Kiosk-Ansicht',
    subtitle: '/dashboard/kiosk',
    categoryLabel: 'Vollbild & Monitor',
    path: '/dashboard/kiosk',
    iconKey: 'kiosk',
    keywords: ['kiosk', 'tv', 'vollbild', 'praesentation', 'monitor'],
  };
}

function createThemeActionItem(theme: CommandPaletteTheme): CommandPaletteItem {
  const nextLabel = theme === 'dark' ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln';
  const stateHint = theme === 'dark' ? 'Aktuell: Dunkles Design' : 'Aktuell: Helles Design';

  return {
    id: 'action:toggle-theme',
    section: 'action',
    title: nextLabel,
    subtitle: stateHint,
    categoryLabel: 'Aktion',
    actionId: 'toggle-theme',
    iconKey: 'theme',
    keywords: [
      'theme',
      'design',
      'hell',
      'helles',
      'hellen',
      'dunkel',
      'dunkles',
      'dunklen',
      'light',
      'dark',
      'modus',
      'darstellung',
    ],
  };
}

function iconKeyForRouteId(routeId: string): CommandPaletteItem['iconKey'] {
  if (routeId === 's-live-simulation') return 'zap';
  if (routeId === 's-dashboard-alarme' || routeId === 's-admin-alarms') return 'alarm';
  return 'route';
}

function mapRouteToPaletteItem(
  route: AppRouteMeta,
  section: 'recent' | 'quick' | 'route',
): CommandPaletteItem {
  return {
    id: `${section}:${route.id}`,
    section,
    title: route.title,
    subtitle: route.path,
    categoryLabel: route.categoryLabel,
    path: route.path,
    iconKey: section === 'recent' ? 'history' : iconKeyForRouteId(route.id),
    keywords: ROUTE_KEYWORDS[route.id] ?? [],
  };
}

function scoreItemMatch(item: CommandPaletteItem, rawQuery: string): number {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return 1;

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 1;

  const titleRaw = item.title.toLowerCase();
  const titleNorm = normalizeSearchText(item.title);
  const categoryNorm = normalizeSearchText(item.categoryLabel);
  const subtitleNorm = normalizeSearchText(item.subtitle);
  const keywordsNorm = item.keywords.map(normalizeSearchText).join(' ');
  const haystack = `${titleRaw} ${titleNorm} ${categoryNorm} ${subtitleNorm} ${keywordsNorm}`;

  for (const term of terms) {
    const rawTerm = rawQuery.toLowerCase().trim();
    if (!haystack.includes(term) && !haystack.includes(rawTerm)) {
      return 0;
    }
  }

  let score = 10;
  if (titleNorm.startsWith(normalizedQuery) || titleRaw.startsWith(rawQuery.toLowerCase().trim())) {
    score += 100;
  } else if (
    titleNorm.split(/\s+/).some((word) => word.startsWith(normalizedQuery)) ||
    titleNorm.includes(normalizedQuery)
  ) {
    score += 55;
  } else if (keywordsNorm.includes(normalizedQuery)) {
    score += 35;
  } else if (categoryNorm.includes(normalizedQuery)) {
    score += 25;
  } else if (subtitleNorm.includes(normalizedQuery)) {
    score += 15;
  }

  return score;
}

/** Baut die strukturierten Gruppen für die Command Palette (leer = Verlauf + Schnellzugriff, Suche = gerankte Treffer). */
export function buildCommandPaletteGroups(params: {
  query: string;
  currentRouteId: string;
  isAdmin: boolean;
  recentRouteIds: string[];
  theme: CommandPaletteTheme;
}): CommandPaletteGroup[] {
  const { query, currentRouteId, isAdmin, recentRouteIds, theme } = params;
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    const groups: CommandPaletteGroup[] = [];
    const recentRoutes = getVisibleRecentRoutes({
      recentIds: recentRouteIds,
      currentRouteId,
      isAdmin,
    });
    if (recentRoutes.length > 0) {
      groups.push({
        id: 'recent',
        label: 'Zuletzt besucht',
        items: recentRoutes.map((route) => mapRouteToPaletteItem(route, 'recent')),
      });
    }

    const recentSet = new Set(recentRoutes.map((route) => route.id));
    const quickItems: CommandPaletteItem[] = [];
    for (const quickId of DAILY_QUICK_ROUTE_IDS) {
      if (quickId === currentRouteId || recentSet.has(quickId)) continue;
      const meta = routeForViewId[quickId];
      if (meta) {
        quickItems.push(mapRouteToPaletteItem(meta, 'quick'));
      }
    }
    quickItems.push(createKioskItem());
    quickItems.push(createThemeActionItem(theme));

    groups.push({
      id: 'quick',
      label: 'Schnellzugriff & Aktionen',
      items: quickItems,
    });

    return groups;
  }

  const allAllowedItems: CommandPaletteItem[] = [];
  for (const route of APP_ROUTES) {
    if (!isAdmin && isAdminRouteId(route.id)) continue;
    allAllowedItems.push(mapRouteToPaletteItem(route, 'route'));
  }
  allAllowedItems.push(createKioskItem());
  allAllowedItems.push(createThemeActionItem(theme));

  const ranked = allAllowedItems
    .map((item, index) => ({ item, index, score: scoreItemMatch(item, trimmedQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item);

  if (ranked.length === 0) {
    return [];
  }

  return [
    {
      id: 'results',
      label: `${ranked.length} ${ranked.length === 1 ? 'Treffer' : 'Treffer'}`,
      items: ranked,
    },
  ];
}
