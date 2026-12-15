import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_CATEGORIES, groupNavCategories } from '../../domain/navData';
import { NavItem } from '../ui/NavItem';
import { Icon } from '../ui/Icon';
import { Badge } from '../ui/Badge';
import { X } from 'lucide-react';
import { routeForViewId, routeForPathname } from '@/app/routes';
import { useOrganization } from '@/auth/organizationContext';
import { version as appVersion } from '../../../package.json';
import {
  CATEGORY_ICONS,
  ITEM_ICONS,
  SidebarQuickSection,
  getVisibleAdminItems,
  matchesNavFilter,
} from './SidebarQuickSection';
import { useSidebarLeadCount } from './useSidebarLeadCount';
import {
  RECENT_ROUTES_CHANGE_EVENT,
  clearRecentRouteIds,
  getVisibleRecentRoutes,
  readRecentRouteIds,
  recordRecentRouteId,
} from './recentRoutes';

export interface SidebarProps {
  isMobile?: boolean;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
  /** Optionales Überschreiben der Lead-Anzahl (z. B. für isolierte Tests); ohne Angabe Live-Abfrage. */
  leadCount?: number | null;
}

export function Sidebar({
  isMobile = false,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer,
  leadCount: leadCountOverride,
}: SidebarProps) {
  const location = useLocation();
  const currentRoute = routeForPathname(location.pathname);
  const { session } = useOrganization();
  const isAdmin = session?.role === 'admin';

  // Finde die Kategorie des aktuellen Pfads heraus
  const currentCategory = NAV_CATEGORIES.find((cat) =>
    cat.items.some((item) => item.id === currentRoute.id),
  )?.id;

  const [openCategories, setOpenCategories] = React.useState<Record<string, boolean>>({
    uebersicht: true,
    crm: true,
    vertrieb: true,
    ...(currentCategory ? { [currentCategory]: true } : {}),
  });

  // Kategorie bei Routenwechsel automatisch öffnen falls noch nicht offen
  useEffect(() => {
    if (currentCategory) {
      setOpenCategories((prev) =>
        prev[currentCategory] ? prev : { ...prev, [currentCategory]: true },
      );
    }
  }, [currentCategory]);

  const drawerRef = useRef<HTMLElement>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentRouteIds());
  const leadCount = useSidebarLeadCount(leadCountOverride);

  useEffect(() => {
    if (currentRoute.id !== 'not-found') {
      setRecentIds(recordRecentRouteId(currentRoute.id));
    }
  }, [currentRoute.id]);

  useEffect(() => {
    const syncRecent = () => setRecentIds(readRecentRouteIds());
    window.addEventListener(RECENT_ROUTES_CHANGE_EVENT, syncRecent);
    return () => window.removeEventListener(RECENT_ROUTES_CHANGE_EVENT, syncRecent);
  }, []);

  const visibleRecentRoutes = useMemo(
    () => getVisibleRecentRoutes({ recentIds, currentRouteId: currentRoute.id, isAdmin }),
    [recentIds, currentRoute.id, isAdmin],
  );

  const normalizedFilter = filterQuery.trim();
  const isFiltering = normalizedFilter.length > 0;

  const navSections = useMemo(() => {
    const allSections = groupNavCategories(NAV_CATEGORIES);
    if (!isFiltering) return allSections;

    return allSections
      .map((section) => ({
        ...section,
        categories: section.categories
          .map((cat) => ({
            ...cat,
            items: cat.items.filter((item) => matchesNavFilter(cat, item, normalizedFilter)),
          }))
          .filter((cat) => cat.items.length > 0),
      }))
      .filter((section) => section.categories.length > 0);
  }, [isFiltering, normalizedFilter]);

  const adminItems = useMemo(() => {
    if (!isAdmin) return [];
    const baseItems = getVisibleAdminItems(isFiltering ? 's-admin-members' : currentRoute.id);
    if (!isFiltering) return baseItems;
    const q = normalizedFilter.toLowerCase();
    return baseItems.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.to.toLowerCase().includes(q) ||
        'administration'.includes(q),
    );
  }, [isAdmin, isFiltering, currentRoute.id, normalizedFilter]);

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const handleLinkClick = () => {
    if (isMobile && onCloseMobileDrawer) {
      onCloseMobileDrawer();
    }
  };

  // Fokus: beim Öffnen in den Drawer, bei jedem Schließen (Escape, X, Hintergrund,
  // Link) zurück zum Menü-Auslöser. Dasselbe Verhalten für alle Schließwege.
  const wasDrawerOpen = useRef(false);
  useEffect(() => {
    const open = isMobile && !!isMobileDrawerOpen;
    if (open && !wasDrawerOpen.current) {
      drawerRef.current?.focus();
    } else if (!open && wasDrawerOpen.current) {
      document.getElementById('mobile-menu-trigger')?.focus();
    }
    wasDrawerOpen.current = open;
  }, [isMobile, isMobileDrawerOpen]);

  // Keyboard navigation for mobile drawer: Escape to close, Tab focus trap, and Focus return
  useEffect(() => {
    if (!isMobile) return;

    if (isMobileDrawerOpen) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onCloseMobileDrawer?.();
          return;
        }

        if (e.key === 'Tab' && drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, [tabindex]:not([tabindex="-1"])',
          );
          if (focusable.length === 0) return;

          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (!first || !last) return;

          if (e.shiftKey) {
            if (document.activeElement === first || document.activeElement === drawerRef.current) {
              e.preventDefault();
              last.focus();
            }
          } else {
            if (document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isMobile, isMobileDrawerOpen, onCloseMobileDrawer]);

  // If mobile and drawer is not open, do not render
  if (isMobile && !isMobileDrawerOpen) {
    return null;
  }

  const content = (
    <>
      <div className="border-0 flex items-center justify-between gap-[var(--space-3)] border-b border-solid border-border-soft p-[var(--space-4)]">
        <div className="flex items-center gap-[var(--space-3)]">
          <img
            src="/assets/logo/leadpilot-logo.png"
            alt="LeadPilot Logo"
            width={80}
            height={36}
            className="h-[36px] w-[80px] object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          {/* G66 / Auftrag 183: Produktname konsistent mit PRODUCT.md. */}
          <span className="text-badge font-bold text-primary uppercase tracking-[0.05em]">
            Dashboard-CRM
          </span>
        </div>

        {isMobile && onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            aria-label="Menü schließen"
            autoFocus
            className="flex items-center justify-center cursor-pointer rounded border-0 bg-transparent p-[6px] text-[var(--color-text-muted)] hover:text-primary"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-[var(--space-3)] px-[var(--space-2)]">
        <SidebarQuickSection
          filterQuery={filterQuery}
          onFilterChange={setFilterQuery}
          recentRoutes={visibleRecentRoutes}
          onClearRecent={() => {
            clearRecentRouteIds();
            setRecentIds([]);
          }}
          onLinkClick={handleLinkClick}
          hasFilterMatches={navSections.length > 0 || adminItems.length > 0}
        />

        {navSections.map((section) => (
          <div
            key={section.id}
            role="group"
            aria-labelledby={`nav-section-${section.id}`}
            className="mb-[var(--space-3)]"
          >
            <div
              id={`nav-section-${section.id}`}
              data-testid={`nav-section-${section.id}`}
              className="px-[10px] pt-[6px] pb-[4px] font-body text-badge font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)] opacity-80"
            >
              {section.label}
            </div>
            {section.categories.map((cat) => {
              const isOpen = isFiltering ? true : !!openCategories[cat.id];
              const iconName = CATEGORY_ICONS[cat.id] || 'layers';
              const hasActiveChild = cat.items.some((item) => item.id === currentRoute.id);

              return (
                <div key={cat.id} className="mb-[4px]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`nav-category-items-${cat.id}`}
                    onClick={() => toggleCategory(cat.id)}
                    className={`w-full flex items-center justify-between rounded-md border-0 bg-transparent cursor-pointer px-[10px] py-[8px] font-body text-meta font-semibold uppercase tracking-[0.04em] select-none text-left transition-[background_150ms_ease,color_150ms_ease] hover:bg-surface ${hasActiveChild ? 'text-primary' : 'text-[var(--color-text-muted)]'}`}
                  >
                    <div className="flex items-center gap-[8px]">
                      <Icon
                        name={iconName}
                        size={15}
                        color={hasActiveChild ? 'var(--color-primary)' : 'var(--color-text-muted)'}
                      />
                      <span>{cat.label}</span>
                    </div>
                    <span aria-hidden="true" className="text-badge opacity-70">
                      {isOpen ? '▲' : '▼'}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={`nav-category-items-${cat.id}`}
                      className="flex flex-col gap-[2px] mt-[2px] pl-[12px]"
                    >
                      {cat.items.map((item) => {
                        const routeMeta = routeForViewId[item.id];
                        const targetPath = routeMeta ? routeMeta.path : '/dashboard';
                        const isItemActive = currentRoute.id === item.id;
                        const itemIcon = ITEM_ICONS[item.id];

                        return (
                          <NavItem
                            key={item.id}
                            to={targetPath}
                            dataTestId={`nav-item-${item.id}`}
                            label={item.label}
                            active={isItemActive}
                            onClick={handleLinkClick}
                            icon={
                              itemIcon ? (
                                <Icon name={itemIcon} size={15} className="shrink-0" />
                              ) : undefined
                            }
                            badge={
                              item.id === 's-leads' && leadCount !== null && leadCount > 0 ? (
                                <Badge variant="cyan">{leadCount}</Badge>
                              ) : null
                            }
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {isAdmin && adminItems.length > 0 && (
          <div className="mt-[var(--space-3)] pt-[var(--space-3)] border-0 border-t border-solid border-border-soft">
            <div className="px-[10px] py-[6px] font-body text-badge font-semibold uppercase tracking-[0.05em] text-accent">
              Administration
            </div>
            {adminItems.map((entry) => (
              <NavItem
                key={entry.id}
                to={entry.to}
                dataTestId={entry.dataTestId}
                label={entry.label}
                active={currentRoute.id === entry.id}
                onClick={handleLinkClick}
              />
            ))}
          </div>
        )}
      </nav>

      <div className="border-0 border-t border-solid border-border-soft px-[var(--space-4)] py-[var(--space-3)] text-badge text-[var(--color-text-muted)]">
        <div>LeadPilot GmbH © 2026</div>
        <div className="text-primary">LeadPilot v{appVersion}</div>
      </div>
    </>
  );

  if (isMobile) {
    // 067J / G56: Der Backdrop ist ein echtes (natives) Button-Element als
    // Geschwister des Drawers — kein fokussierbares div mit vorgetäuschter
    // Rolle. Klick und Tastatur (nativ) schließen, Escape läuft zusätzlich
    // über den window-Keydown-Listener (inkl. Fokus-Restore auf den Trigger).
    return (
      <div className="fixed inset-0 z-[1040] animate-[backdrop-fade-in_150ms_ease-out]">
        <button
          type="button"
          aria-label="Menü schließen (Hintergrund)"
          tabIndex={-1}
          onClick={onCloseMobileDrawer}
          className="absolute inset-0 bg-[rgba(6,22,19,0.78)] backdrop-blur-[4px] cursor-default"
        />
        <aside
          ref={drawerRef}
          id="mobile-sidebar-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Hauptnavigation"
          tabIndex={-1}
          className="border-0 fixed top-0 left-0 bottom-0 z-[1050] flex flex-col h-screen overflow-hidden w-[min(280px,85vw)] border-r border-solid border-border bg-background-deep shadow-modal outline-hidden animate-[drawer-slide-in_200ms_cubic-bezier(0.16,1,0.3,1)]"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {content}
        </aside>
      </div>
    );
  }

  return (
    <aside className="border-0 flex flex-col h-screen overflow-hidden shrink-0 w-[260px] border-r border-solid border-border bg-[var(--color-shell-sidebar)] backdrop-blur">
      {content}
    </aside>
  );
}
