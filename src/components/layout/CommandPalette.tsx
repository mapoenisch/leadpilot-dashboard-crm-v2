import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Bell, Clock, CornerDownLeft, Maximize2, Moon, Search, Sun, X, Zap } from 'lucide-react';
import {
  buildCommandPaletteGroups,
  type CommandPaletteItem,
  type CommandPaletteTheme,
} from './commandPaletteItems';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  currentRouteId: string;
  isAdmin: boolean;
  recentRouteIds: string[];
  theme: CommandPaletteTheme;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

function renderPaletteIcon(iconKey: CommandPaletteItem['iconKey'], theme: CommandPaletteTheme) {
  switch (iconKey) {
    case 'history':
      return <Clock size={16} aria-hidden="true" className="shrink-0 text-primary" />;
    case 'theme':
      return theme === 'dark' ? (
        <Sun size={16} aria-hidden="true" className="shrink-0 text-accent" />
      ) : (
        <Moon size={16} aria-hidden="true" className="shrink-0 text-accent" />
      );
    case 'kiosk':
      return <Maximize2 size={16} aria-hidden="true" className="shrink-0 text-primary" />;
    case 'alarm':
      return <Bell size={16} aria-hidden="true" className="shrink-0 text-accent" />;
    case 'zap':
      return <Zap size={16} aria-hidden="true" className="shrink-0 text-primary" />;
    default:
      return (
        <CornerDownLeft
          size={15}
          aria-hidden="true"
          className="shrink-0 text-[var(--color-text-muted)]"
        />
      );
  }
}

export function CommandPalette({
  isOpen,
  onClose,
  currentRouteId,
  isAdmin,
  recentRouteIds,
  theme,
  onToggleTheme,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<Record<string, HTMLElement | null>>({});

  const listboxId = useId();
  const baseId = useId();

  const groups = useMemo(
    () => buildCommandPaletteGroups({ query, currentRouteId, isAdmin, recentRouteIds, theme }),
    [query, currentRouteId, isAdmin, recentRouteIds, theme],
  );

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (activeIndex >= flatItems.length && flatItems.length > 0) {
      setActiveIndex(flatItems.length - 1);
    }
  }, [activeIndex, flatItems.length]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();

    return () => {
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected && typeof prev.focus === 'function') {
        prev.focus();
      }
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const activeItem = flatItems[activeIndex];
    if (!activeItem) return;
    optionRefs.current[activeItem.id]?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, activeIndex, flatItems]);

  if (!isOpen) {
    return null;
  }

  const executeItem = (item: CommandPaletteItem) => {
    if (item.actionId === 'toggle-theme') {
      onToggleTheme();
      onClose();
      return;
    }
    if (item.path) {
      onNavigate(item.path);
      onClose();
    }
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key === 'Tab' && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(flatItems.length - 1);
    } else if (e.key === 'Enter') {
      const selected = flatItems[activeIndex];
      if (selected) {
        e.preventDefault();
        // Beide Ausführungswege (Maus und Tastatur) laufen über denselben
        // Button-Klick, damit der Navigationsschutz (data-leave-guard) greift.
        optionRefs.current[selected.id]?.click();
      }
    }
  };

  const activeItem = flatItems[activeIndex];
  const activeOptionId = activeItem ? `${baseId}-opt-${activeItem.id}` : undefined;
  // Navigationsschutz: markierte Buttons fängt `useInAppLinkGuard` ab, bevor die
  // Route wechselt. Dieselbe Route (kein Unmount) braucht keine Rückfrage.
  const currentPath = typeof window === 'undefined' ? '' : window.location.pathname;

  let runningIndex = 0;

  return (
    <div className="fixed inset-0 z-[1060] flex items-start justify-center px-[var(--space-4)] pt-[8vh] sm:pt-[12vh]">
      <button
        type="button"
        aria-label="Schnellsuche schließen (Hintergrund)"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 border-0 bg-[var(--color-backdrop)] backdrop-blur-[4px] cursor-default"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Schnellsuche und Aktionen"
        data-testid="command-palette-dialog"
        onKeyDown={handleDialogKeyDown}
        className="relative z-[1061] flex w-full max-w-[600px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-solid border-border-strong bg-background-deep shadow-modal outline-hidden animate-[backdrop-fade-in_150ms_ease-out] motion-reduce:animate-none"
      >
        <div className="flex items-center gap-[var(--space-3)] border-0 border-b border-solid border-border-soft bg-surface px-[var(--space-4)] py-[var(--space-3)]">
          <Search size={18} aria-hidden="true" className="shrink-0 text-primary" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={flatItems.length > 0}
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-label="Ansicht, Route oder Aktion suchen"
            data-testid="command-palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Ansicht, Route oder Aktion suchen …"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 font-body text-body text-text placeholder:text-[var(--color-text-muted)] focus:outline-hidden"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Suchfeld leeren"
              data-testid="command-palette-clear"
              className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded border-0 bg-transparent text-[var(--color-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--color-surface-hover)] hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Esc – Schnellsuche schließen"
            data-testid="command-palette-close"
            className="inline-flex min-h-[30px] items-center justify-center rounded-md border border-solid border-border bg-transparent px-[8px] font-mono text-badge text-[var(--color-text-muted)] transition-colors duration-150 ease-out hover:bg-[var(--color-surface-hover)] hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div
          id={listboxId}
          role="listbox"
          aria-label="Verfügbare Ansichten und Aktionen"
          className="max-h-[min(56vh,420px)] overflow-y-auto overscroll-contain p-[var(--space-2)]"
        >
          {groups.length === 0 ? (
            <div
              data-testid="command-palette-empty"
              className="px-[var(--space-4)] py-[var(--space-6)] text-center"
            >
              <p className="m-0 font-body text-body-sm font-medium text-text">
                Keine passenden Ansichten oder Aktionen gefunden.
              </p>
              <p className="m-0 mt-[var(--space-1)] font-body text-meta text-[var(--color-text-muted)]">
                Suche nach Kategorie, Titel oder Pfad (z. B. Leads, Finanzen, Alarme, Kiosk).
              </p>
            </div>
          ) : (
            groups.map((group) => {
              const headingId = `${baseId}-group-${group.id}`;
              return (
                <div
                  key={group.id}
                  role="group"
                  aria-labelledby={headingId}
                  className="mb-[var(--space-2)] last:mb-0"
                >
                  <div
                    id={headingId}
                    role="presentation"
                    className="px-[var(--space-3)] py-[var(--space-1)] font-body text-badge font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]"
                  >
                    {group.label}
                  </div>
                  {group.items.map((item) => {
                    const currentIdx = runningIndex;
                    runningIndex += 1;
                    const isSelected = currentIdx === activeIndex;
                    const optionId = `${baseId}-opt-${item.id}`;

                    return (
                      <button
                        key={item.id}
                        id={optionId}
                        ref={(el) => {
                          optionRefs.current[item.id] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={-1}
                        data-leave-guard={item.path && item.path !== currentPath ? '' : undefined}
                        data-testid={`command-palette-option-${item.id}`}
                        onMouseEnter={() => setActiveIndex(currentIdx)}
                        onClick={() => executeItem(item)}
                        className={`flex w-full min-h-[44px] items-center justify-between gap-[var(--space-3)] rounded-md border-0 px-[var(--space-3)] py-[var(--space-2)] text-left cursor-pointer transition-colors duration-150 ease-out motion-reduce:transition-none ${
                          isSelected
                            ? 'bg-primary-soft text-text'
                            : 'bg-transparent text-text hover:bg-[var(--color-surface-hover)]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-[var(--space-3)]">
                          {renderPaletteIcon(item.iconKey, theme)}
                          <span className="min-w-0">
                            <span
                              className={`block truncate font-body text-body-sm ${
                                isSelected ? 'font-semibold text-primary' : 'font-medium text-text'
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="block truncate font-mono text-badge text-[var(--color-text-muted)]">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>
                        <span className="hidden sm:inline shrink-0 rounded border border-solid border-border-soft bg-[var(--color-surface-subtle)] px-[8px] py-[2px] font-body text-badge text-[var(--color-text-muted)]">
                          {item.categoryLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="hidden sm:flex items-center justify-between border-0 border-t border-solid border-border-soft bg-surface px-[var(--space-4)] py-[var(--space-2)] font-body text-badge text-[var(--color-text-muted)]">
          <div className="flex items-center gap-[var(--space-4)]">
            <span>↑↓ Navigieren</span>
            <span>↵ Öffnen</span>
            <span>Esc Schließen</span>
          </div>
          <span>Kategorien, Routen &amp; Aktionen</span>
        </div>
      </div>
    </div>
  );
}
