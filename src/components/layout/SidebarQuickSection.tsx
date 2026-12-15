import { Search, X } from 'lucide-react';
import type { NavCategory } from '@/types/dashboard';
import { routeForViewId, type AppRouteMeta } from '@/app/routes';
import { NavItem } from '../ui/NavItem';
import { Icon } from '../ui/Icon';

export const CATEGORY_ICONS: Record<string, string> = {
  uebersicht: 'trendingUp',
  crm: 'user',
  unternehmen: 'building',
  produkt: 'product',
  markt: 'target',
  kunden: 'users',
  vertrieb: 'pieChart',
  finanzen: 'dollar',
  organisation: 'briefcase',
  strategie: 'award',
  resources: 'layers',
  recht: 'fileText',
};

export const ITEM_ICONS: Partial<Record<string, string>> = {
  's-live-simulation': 'zap',
  's-kampagne-internal': 'folderOpen',
};

export interface AdminNavEntry {
  id: string;
  to: string;
  dataTestId: string;
  label: string;
}

export function getVisibleAdminItems(currentRouteId: string): AdminNavEntry[] {
  const base: AdminNavEntry[] = [
    {
      id: 's-admin-members',
      to: '/admin/members',
      dataTestId: 'nav-item-admin-members',
      label: 'Mitgliederverwaltung',
    },
    {
      id: 's-admin-teams',
      to: '/admin/teams',
      dataTestId: 'nav-item-admin-teams',
      label: 'Dashboard-Teams',
    },
    {
      id: 's-admin-audit',
      to: '/admin/audit',
      dataTestId: 'nav-item-admin-audit',
      label: 'Audit-Log',
    },
    {
      id: 's-admin-health',
      to: '/admin/health',
      dataTestId: 'nav-item-admin-health',
      label: 'Systemdiagnose',
    },
  ];

  if (currentRouteId.startsWith('s-admin') || currentRouteId === 's-dashboard-alarme') {
    base.push({
      id: 's-admin-alarms',
      to: '/admin/alarme',
      dataTestId: 'nav-item-admin-alarms',
      label: 'Alarme',
    });
  }

  if (currentRouteId.startsWith('s-admin')) {
    base.push({
      id: 's-admin-rollout',
      to: '/admin/umstellung',
      dataTestId: 'nav-item-admin-rollout',
      label: 'Umstellung vorbereiten',
    });
  }

  return base;
}

export function matchesNavFilter(
  cat: NavCategory,
  item: { id: string; label: string },
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const routeMeta = routeForViewId[item.id];
  const path = routeMeta ? routeMeta.path.toLowerCase() : '';
  return (
    item.label.toLowerCase().includes(q) || cat.label.toLowerCase().includes(q) || path.includes(q)
  );
}

export interface SidebarQuickSectionProps {
  filterQuery: string;
  onFilterChange: (next: string) => void;
  recentRoutes: AppRouteMeta[];
  onClearRecent: () => void;
  onLinkClick: () => void;
  hasFilterMatches: boolean;
}

export function SidebarQuickSection({
  filterQuery,
  onFilterChange,
  recentRoutes,
  onClearRecent,
  onLinkClick,
  hasFilterMatches,
}: SidebarQuickSectionProps) {
  const trimmedFilter = filterQuery.trim();
  const showRecent = trimmedFilter === '' && recentRoutes.length > 0;

  return (
    <>
      <div className="px-[6px] pb-[var(--space-2)]">
        <div className="relative flex items-center">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-[10px] text-[var(--color-text-muted)]"
          />
          <input
            type="text"
            data-testid="sidebar-nav-filter"
            value={filterQuery}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Menü filtern …"
            aria-label="Navigation filtern"
            spellCheck={false}
            autoComplete="off"
            className="w-full min-h-[34px] rounded-md border border-solid border-border-soft bg-[var(--color-input-bg)] pl-[30px] pr-[28px] py-[6px] font-body text-body-sm text-text placeholder:text-[var(--color-text-muted)] focus:border-primary focus:outline-hidden"
          />
          {filterQuery.length > 0 && (
            <button
              type="button"
              data-testid="sidebar-nav-filter-clear"
              aria-label="Menüfilter zurücksetzen"
              onClick={() => onFilterChange('')}
              className="absolute right-[4px] inline-flex min-h-[26px] min-w-[26px] items-center justify-center rounded border-0 bg-transparent text-[var(--color-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--color-surface-hover)] hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
        {trimmedFilter !== '' && !hasFilterMatches && (
          <div
            data-testid="sidebar-nav-filter-empty"
            className="mt-[var(--space-2)] rounded-md border border-solid border-border-soft bg-[var(--color-surface-subtle)] px-[10px] py-[8px] font-body text-meta text-[var(--color-text-muted)]"
          >
            Keine Einträge für „{trimmedFilter}“.
          </div>
        )}
      </div>

      {showRecent && (
        <section
          aria-label="Zuletzt besucht"
          data-testid="sidebar-recent-section"
          className="mb-[var(--space-3)] border-0 border-b border-solid border-border-soft pb-[var(--space-3)]"
        >
          <div className="flex items-center justify-between px-[10px] pt-[4px] pb-[4px]">
            <span className="font-body text-badge font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)] opacity-80">
              Zuletzt besucht
            </span>
            <button
              type="button"
              data-testid="sidebar-recent-clear"
              aria-label="Verlauf zuletzt besuchter Ansichten leeren"
              title="Verlauf leeren"
              onClick={onClearRecent}
              className="inline-flex items-center rounded border-0 bg-transparent px-[4px] py-[2px] font-body text-badge text-[var(--color-text-muted)] transition-colors duration-150 ease-out hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              Leeren
            </button>
          </div>
          <div className="flex flex-col gap-[2px]">
            {recentRoutes.map((route) => {
              const itemIcon = ITEM_ICONS[route.id];
              return (
                <NavItem
                  key={route.id}
                  to={route.path}
                  dataTestId={`quick-nav-item-${route.id}`}
                  label={route.title}
                  active={false}
                  onClick={onLinkClick}
                  icon={
                    itemIcon ? <Icon name={itemIcon} size={14} className="shrink-0" /> : undefined
                  }
                />
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
