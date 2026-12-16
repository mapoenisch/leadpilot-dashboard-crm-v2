import { BookOpen, LogOut, Menu, Moon, Search, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ThemeMode } from './Layout';

export interface HeaderProps {
  currentViewTitle: string;
  categoryLabel?: string;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
  isMobile?: boolean;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  /** Öffnet die globale Schnellsuche (`Cmd/Ctrl+K`). */
  onOpenCommandPalette?: () => void;
  /** Öffnet das zentrale Glossar-Drawer. */
  onOpenGlossary?: () => void;
  /** Angemeldete Person (E-Mail aus der Sitzung); ohne Angabe entfällt der Profilbereich. */
  userEmail?: string;
  /** Optionaler expliziter Anzeigename; ohne Angabe aus `userEmail` abgeleitet. */
  userDisplayName?: string;
  userRoleLabel?: string;
  onLogout?: () => void;
  alarmSlot?: ReactNode;
}

export function formatUserIdentity(
  userEmail: string,
  userDisplayName?: string,
): { displayName: string; initials: string } {
  const explicit = userDisplayName?.trim();
  let displayName = explicit || '';

  if (!displayName) {
    const localPart = (userEmail.split('@')[0] ?? '').split('+')[0] ?? '';
    const tokens = localPart
      .split(/[._-]+/)
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => token.charAt(0).toUpperCase() + token.slice(1).toLowerCase());
    displayName = tokens.join(' ') || userEmail;
  }

  const words = displayName.split(/\s+/).filter(Boolean);
  let initials = 'LP';
  if (words.length >= 2) {
    const first = words[0]?.charAt(0) ?? '';
    const last = words[words.length - 1]?.charAt(0) ?? '';
    initials = `${first}${last}`.toUpperCase() || 'LP';
  } else if (words[0]) {
    initials = words[0].slice(0, 2).toUpperCase();
  }

  return { displayName, initials };
}

function getCommandShortcutLabel(): string {
  if (
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
  ) {
    return '⌘K';
  }
  return 'Strg+K';
}

export function Header({
  currentViewTitle,
  categoryLabel,
  onToggleMobileMenu,
  isMobileMenuOpen = false,
  isMobile = false,
  theme = 'dark',
  onToggleTheme,
  onOpenCommandPalette,
  onOpenGlossary,
  userEmail,
  userDisplayName,
  userRoleLabel,
  onLogout,
  alarmSlot,
}: HeaderProps) {
  const userIdentity = userEmail ? formatUserIdentity(userEmail, userDisplayName) : null;
  const shortcutLabel = getCommandShortcutLabel();
  return (
    <header className="border-0 app-header flex items-center justify-between flex-wrap gap-[var(--space-3)] box-border w-full min-h-[56px] border-b border-solid border-border bg-[var(--color-shell-header)] backdrop-blur-sm px-[var(--space-4)] z-10">
      <div className="flex items-center gap-[var(--space-3)] min-w-0 flex-[1_1_auto]">
        {isMobile && onToggleMobileMenu && (
          <button
            type="button"
            id="mobile-menu-trigger"
            aria-label="Hauptmenü umschalten"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-sidebar-drawer"
            onClick={onToggleMobileMenu}
            className="inline-flex items-center justify-center shrink-0 cursor-pointer rounded-md border border-solid border-border bg-transparent p-[6px] text-primary"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="flex items-center gap-[var(--space-2)] min-w-0 overflow-hidden">
          {categoryLabel && (
            <span className="header-category-label whitespace-nowrap text-meta uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
              {categoryLabel} /
            </span>
          )}
          <p
            data-testid="header-view-title"
            className="m-0 font-display text-dash-title font-semibold text-text whitespace-nowrap overflow-hidden text-ellipsis"
          >
            {currentViewTitle}
          </p>
        </div>
      </div>

      <div className="header-user-profile flex items-center gap-[var(--space-2)] sm:gap-[var(--space-3)] min-w-0 shrink-0">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            data-testid="command-palette-trigger"
            aria-label={`Schnellsuche ${shortcutLabel} öffnen`}
            title={`Schnellsuche & Aktionen (${shortcutLabel})`}
            className="inline-flex items-center gap-[8px] shrink-0 cursor-pointer rounded-md border border-solid border-border bg-[var(--color-surface-subtle)] px-[8px] sm:px-[10px] py-[6px] min-h-[34px] text-meta font-medium text-[var(--color-text-muted)] transition-colors duration-150 ease-out hover:bg-surface-raised hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Search size={16} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="header-search-label hidden sm:inline">Schnellsuche</span>{' '}
            <kbd className="hidden md:inline-flex items-center rounded border border-solid border-border-soft bg-background-deep px-[5px] py-[1px] font-mono text-badge text-[var(--color-text-muted)]">
              {shortcutLabel}
            </kbd>
          </button>
        )}
        {userEmail && alarmSlot}
        {/* Auftrag 185 (Welle 6): zentrales Glossar für alle Fachkürzel. */}
        {onOpenGlossary && (
          <button
            type="button"
            onClick={onOpenGlossary}
            data-testid="glossary-trigger"
            aria-label="Glossar öffnen"
            title="Glossar: Fachkürzel der Oberfläche erklärt"
            className="flex items-center justify-center shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-[6px] text-primary transition-colors hover:bg-surface-raised focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
          >
            <BookOpen size={18} aria-hidden="true" />
          </button>
        )}
        {/* G39 Welle 1 (Auftrag 054, Block A): Theme-Umschalter. Klassen-
             basiert (kein style-Prop) — nimmt die Block-D-Migration vorweg. */}
        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'light'}
            aria-label={
              theme === 'dark' ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'
            }
            title={theme === 'dark' ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'}
            className="flex items-center justify-center shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-[6px] text-primary transition-colors hover:bg-surface-raised"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}
        {userIdentity && userEmail && (
          <div
            data-testid="header-user-identity"
            role="group"
            title={userRoleLabel ? `${userEmail} · ${userRoleLabel}` : userEmail}
            aria-label={
              userRoleLabel
                ? `${userIdentity.displayName} (${userEmail}), ${userRoleLabel}`
                : `${userIdentity.displayName} (${userEmail})`
            }
            className="flex items-center gap-[10px] min-w-0"
          >
            <div
              aria-hidden="true"
              data-testid="header-user-initials"
              className="flex items-center justify-center shrink-0 rounded-full bg-surface-raised text-primary font-bold text-badge w-[32px] h-[32px] uppercase tracking-[0.02em]"
            >
              {userIdentity.initials}
            </div>
            <div className="header-user-details text-meta min-w-0">
              <div
                data-testid="header-user-name"
                className="text-text font-semibold whitespace-nowrap overflow-hidden text-ellipsis max-w-[180px]"
              >
                {userIdentity.displayName}
              </div>
              {userRoleLabel && (
                <div className="header-user-role whitespace-nowrap overflow-hidden text-ellipsis text-badge text-[var(--color-text-muted)]">
                  {userRoleLabel}
                </div>
              )}
            </div>
          </div>
        )}
        {/* Paket H (Auftrag 105): Abmelden ist eine dauerhaft sichtbare Profilaktion
            (vorher: unsichtbarer Hover-Button unten rechts). Auf dem Handy bleibt das
            Symbol sichtbar, der Name steht im zugänglichen Namen. */}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Abmelden"
            data-testid="logout-button"
            // Auftrag 077: ungespeicherte Dashboard-Änderungen fragen vor dem Abmelden nach.
            data-leave-guard=""
            title={userEmail ? `Angemeldet als ${userEmail} — Abmelden` : 'Abmelden'}
            className="inline-flex items-center gap-[6px] shrink-0 cursor-pointer rounded-md border border-solid border-border bg-transparent px-[10px] py-[6px] text-meta font-medium text-text transition-colors hover:bg-surface-raised"
          >
            <LogOut size={16} className="text-primary" aria-hidden="true" />
            <span className="header-logout-label">Abmelden</span>
          </button>
        )}
      </div>

      <style>{`
        @media (max-width: 600px) {
          .header-category-label {
            display: none !important;
          }
        }
        @media (max-width: 480px) {
          .app-header {
            padding: 8px 12px !important;
          }
          /* Zweite Nacharbeit 054: Nutzername (nicht nur Rolle) ausblenden —
             nur Avatar-Kreis bleibt (gängiges responsives Muster). Schafft
             Platz für den Theme-Toggle, ohne dass vorher einzeilige Header
             neu umbrechen. Die alte 340px-Regel ist darin aufgegangen. */
          .header-user-details,
          .header-logout-label {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
