import type { ReactNode } from 'react';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

// 067I / G52: Einheitliche Datenzustände je Route — loading, empty, error,
// ready. Statische Domänendaten sind stets ready/leer-sicher; async-Quellen
// nutzen alle vier Zustände ohne eigene Sonderlogik.
// Auftrag 184 (Welle 5): Loading mit Skeleton, Empty mit optionaler Aktion,
// Error mit Button-Komponente. Alle bisherigen Props bleiben gültig.
export type DataStateStatus = 'loading' | 'empty' | 'error' | 'ready';

export interface DataStateAction {
  label: string;
  onClick: () => void;
}

export interface DataStateProps {
  status: DataStateStatus;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Auftrag 184: optionaler Titel über dem Leerzustand-Text. */
  emptyTitle?: string;
  /** Auftrag 184: optionale Aktion im Leerzustand (z. B. „Ersten Eintrag anlegen“). */
  emptyAction?: DataStateAction;
  /** Auftrag 184: optionaler Titel über der Fehlermeldung. */
  errorTitle?: string;
  /** Auftrag 184: Anzahl der Skeleton-Zeilen im Ladezustand (Standard 3). */
  skeletonRows?: number;
  children?: ReactNode;
}

export function DataState({
  status,
  loadingText = 'Daten werden geladen …',
  emptyText = 'Keine Daten vorhanden.',
  errorText = 'Daten konnten nicht geladen werden. Versuche es erneut oder lade die Seite neu.',
  onRetry,
  retryLabel = 'Erneut versuchen',
  emptyTitle,
  emptyAction,
  errorTitle,
  skeletonRows = 3,
  children,
}: DataStateProps) {
  if (status === 'loading') {
    return (
      <div role="status" aria-live="polite" className="flex w-full flex-col gap-[var(--space-2)]">
        <span className="sr-only">{loadingText}</span>
        {Array.from({ length: Math.max(1, skeletonRows) }, (_, index) => (
          <Skeleton
            key={index}
            variant="text"
            height={index === 0 ? 20 : 12}
            width={index === 0 ? '40%' : '100%'}
          />
        ))}
      </div>
    );
  }
  if (status === 'empty') {
    return (
      <div className="flex flex-col items-center gap-[var(--space-2)] rounded-lg border border-dashed border-border px-[var(--space-4)] py-[var(--space-6)] text-center">
        {emptyTitle ? <p className="m-0 text-body font-semibold text-text">{emptyTitle}</p> : null}
        <p className="m-0 text-body-sm text-[var(--color-text-muted)]">{emptyText}</p>
        {emptyAction ? (
          <Button variant="secondary" size="sm" onClick={emptyAction.onClick}>
            {emptyAction.label}
          </Button>
        ) : null}
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-[var(--space-2)] rounded-lg border border-error/40 bg-error/10 px-[var(--space-4)] py-[var(--space-3)]"
      >
        {errorTitle ? <p className="m-0 text-body font-semibold text-error">{errorTitle}</p> : null}
        <p className="m-0 text-body-sm text-error">{errorText}</p>
        {onRetry ? (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
      </div>
    );
  }
  return <>{children}</>;
}
