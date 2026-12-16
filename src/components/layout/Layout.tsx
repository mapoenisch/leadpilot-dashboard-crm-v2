import { useState, useEffect } from 'react';
import { useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { SimulationBar } from './SimulationBar';
import { CommandPalette } from './CommandPalette';
import { GlossaryDrawer } from './GlossaryDrawer';
import {
  RECENT_ROUTES_CHANGE_EVENT,
  readRecentRouteIds,
  recordRecentRouteId,
} from './recentRoutes';
import { routeForPathname } from '@/app/routes';
import { useAuth } from '@/auth/AuthContext';
import { useOrganization } from '@/auth/organizationContext';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'leadpilot-theme';

export function getInitialTheme(): ThemeMode {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
    }
  } catch {
    // Private-Modus, SecurityError oder Storage nicht verfügbar: Fallback auf dark.
  }
  return 'dark';
}

const ROLE_LABELS = {
  admin: 'Administrator',
  manager: 'Manager',
  viewer: 'Nur Lesen',
} as const;

export interface LayoutProps {
  alarmSlot?: React.ReactNode;
}

export function Layout({ alarmSlot }: LayoutProps = {}) {
  const location = useLocation();
  const meta = routeForPathname(location.pathname);

  // G39 Welle 1 (Auftrag 054, Block A): explizite Theme-Umschaltung.
  // Standard exakt der heutige Zustand (dunkel), kein prefers-color-scheme-
  // Automatismus — Persistenz in localStorage.
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      }
    } catch {
      // Private-Modus o. ä.: Theme gilt für die Session, kein Fehler.
    }
  }, [theme]);

  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState<boolean>(false);
  const [recentRouteIds, setRecentRouteIds] = useState<string[]>(() => readRecentRouteIds());

  useEffect(() => {
    if (meta.id !== 'not-found') {
      setRecentRouteIds(recordRecentRouteId(meta.id));
    }
  }, [meta.id]);

  useEffect(() => {
    const syncRecent = () => setRecentRouteIds(readRecentRouteIds());
    window.addEventListener(RECENT_ROUTES_CHANGE_EVENT, syncRecent);
    return () => window.removeEventListener(RECENT_ROUTES_CHANGE_EVENT, syncRecent);
  }, []);

  useEffect(() => {
    const handleCommandShortcut = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'k') {
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable);

      const insideCommandPalette = Boolean(
        target?.closest?.('[data-testid="command-palette-dialog"]'),
      );
      if (isEditable && !insideCommandPalette) {
        return;
      }

      const openDialog = document.querySelector('[role="dialog"][aria-modal="true"]');
      if (openDialog && openDialog.getAttribute('data-testid') !== 'command-palette-dialog') {
        return;
      }

      e.preventDefault();
      setIsCommandPaletteOpen((prev) => !prev);
    };

    window.addEventListener('keydown', handleCommandShortcut);
    return () => window.removeEventListener('keydown', handleCommandShortcut);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileDrawerOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { user, logout } = useAuth();
  const { session } = useOrganization();
  const navigate = useNavigate();

  // Benutzerwechsel oder Abmeldung: offenes Menü der vorherigen Sitzung nicht übernehmen.
  const userId = user?.id ?? null;
  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsCommandPaletteOpen(false);
    setIsGlossaryOpen(false);
  }, [userId]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleToggleDrawer = () => {
    setIsMobileDrawerOpen((prev) => !prev);
  };

  const handleCloseDrawer = () => {
    setIsMobileDrawerOpen(false);
  };

  return (
    <div className="flex w-screen max-w-[100vw] h-screen overflow-hidden box-border font-body bg-[radial-gradient(120%_120%_at_50%_0%,var(--color-bg)_0%,var(--color-bg-deep)_100%)]">
      {/* 067J / G56: Skip-Link zum Hauptinhalt (Tastaturbedienung, WCAG 2.4.1). */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[2000] focus:rounded-md focus:bg-background-deep focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-primary focus:outline-hidden focus:ring-2 focus:ring-primary"
      >
        Zum Hauptinhalt springen
      </a>
      {/* Sidebar (Desktop static or Mobile Drawer) */}
      <Sidebar
        isMobile={isMobile}
        isMobileDrawerOpen={isMobileDrawerOpen}
        onCloseMobileDrawer={handleCloseDrawer}
      />

      {/* Main Content Area */}
      <div
        className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden"
        aria-hidden={isMobile && isMobileDrawerOpen}
        {...(isMobile && isMobileDrawerOpen ? { inert: '' } : {})}
      >
        <Header
          currentViewTitle={meta.title}
          categoryLabel={meta.categoryLabel}
          onToggleMobileMenu={handleToggleDrawer}
          isMobileMenuOpen={isMobileDrawerOpen}
          isMobile={isMobile}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenGlossary={() => setIsGlossaryOpen(true)}
          userEmail={user?.email}
          userRoleLabel={session ? ROLE_LABELS[session.role] : undefined}
          onLogout={handleLogout}
          alarmSlot={alarmSlot}
        />
        <SimulationBar />
        <main
          id="main-content"
          tabIndex={0}
          aria-label="Hauptinhalt"
          className={`flex-1 overflow-y-auto box-border ${isMobile ? 'p-[var(--space-4)]' : 'p-[var(--space-6)]'}`}
        >
          <Outlet />
        </main>
      </div>

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        currentRouteId={meta.id}
        isAdmin={session?.role === 'admin'}
        recentRouteIds={recentRouteIds}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onNavigate={(path) => navigate(path)}
      />

      <GlossaryDrawer open={isGlossaryOpen} onClose={() => setIsGlossaryOpen(false)} />
    </div>
  );
}
