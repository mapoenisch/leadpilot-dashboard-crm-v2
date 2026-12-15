import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export interface Column<T = Record<string, unknown>> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
  /** Auftrag 184: Spalte sortierbar (wirkt nur mit `onSortChange`). */
  sortable?: boolean;
  /** Auftrag 184: Ausrichtung von Kopf und Zellen. */
  align?: 'left' | 'right' | 'center';
}

export type TableSortDirection = 'asc' | 'desc';

export interface TableSort {
  key: string;
  direction: TableSortDirection;
}

export interface TableProps<T = Record<string, unknown>> {
  columns: Column<T>[];
  rows: T[];
  emptyText?: string;
  /** Auftrag 184: optionale Aktion im Leerzustand. */
  emptyAction?: React.ReactNode;
  minWidth?: string;
  ariaLabel?: string;
  /** Auftrag 184: aktuelle Sortierung (kontrolliert). */
  sort?: TableSort | null;
  /** Auftrag 184: Sortierwechsel asc → desc → aufheben. */
  onSortChange?: (sort: TableSort | null) => void;
  /** Auftrag 184: optionale Zeilen-Aktionen (eigene Spalte am Zeilenende). */
  rowActions?: (row: T) => React.ReactNode;
  rowActionsLabel?: string;
  /** Auftrag 184: Ergebniszähler unter der Tabelle. */
  resultCount?: number;
  totalCount?: number;
  /** Auftrag 184: Pagination-Slot unter der Tabelle. */
  pagination?: React.ReactNode;
  /** Auftrag 184: stabile Zeilen-ID (Standard: `id`-Feld oder Index). */
  getRowId?: (row: T) => string | number;
}

// minWidth ist ein offener String-Prop: alle im Repo vorkommenden Werte sind
// als Variante abgebildet (Fallback = Default) — kein style-Attribut nötig.
const tableVariants = cva('w-full border-collapse font-body text-body-sm', {
  variants: {
    minWidth: {
      '500px': 'min-w-[500px]',
      '550px': 'min-w-[550px]',
      '650px': 'min-w-[650px]',
    },
  },
  defaultVariants: {
    minWidth: '500px',
  },
});

function cellValue(row: object, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

const alignClass: Record<NonNullable<Column['align']>, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

function nextSort(current: TableSort | null | undefined, key: string): TableSort | null {
  if (!current || current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return null;
}

function ariaSortFor<T>(
  column: Column<T>,
  sort: TableSort | null | undefined,
): 'ascending' | 'descending' | 'none' | undefined {
  if (!column.sortable) return undefined;
  if (!sort || sort.key !== column.key) return 'none';
  return sort.direction === 'asc' ? 'ascending' : 'descending';
}

export function Table<T extends object>({
  columns = [],
  rows = [],
  emptyText = 'Keine Einträge vorhanden',
  emptyAction,
  minWidth,
  ariaLabel,
  sort,
  onSortChange,
  rowActions,
  rowActionsLabel = 'Aktionen',
  resultCount,
  totalCount,
  pagination,
  getRowId,
}: TableProps<T>) {
  const columnCount = columns.length + (rowActions ? 1 : 0);
  const hasFooter = typeof resultCount === 'number' || pagination !== undefined;
  const resultLabel =
    typeof resultCount === 'number'
      ? totalCount !== undefined
        ? `${resultCount} von ${totalCount} Einträgen`
        : `${resultCount} ${resultCount === 1 ? 'Eintrag' : 'Einträge'}`
      : null;

  return (
    <div className="flex w-full flex-col gap-[var(--space-2)]">
      <div
        tabIndex={0}
        role="region"
        aria-label={ariaLabel ?? 'Tabelle'}
        className="w-full overflow-x-auto [-webkit-overflow-scrolling:touch]"
      >
        <table
          className={cn(
            tableVariants({
              minWidth: minWidth === '550px' || minWidth === '650px' ? minWidth : '500px',
            }),
          )}
        >
          <thead>
            <tr>
              {columns.map((col) => {
                const ariaSort = ariaSortFor(col, sort);
                const sortable = Boolean(col.sortable && onSortChange);
                const SortIcon =
                  sort?.key === col.key
                    ? sort.direction === 'asc'
                      ? ArrowUp
                      : ArrowDown
                    : ArrowUpDown;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={cn(
                      'px-4 py-[10px] font-semibold text-[var(--color-text-muted)] text-meta border-b border-solid border-border whitespace-nowrap',
                      alignClass[col.align ?? 'left'],
                    )}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => onSortChange?.(nextSort(sort, col.key))}
                        className="inline-flex items-center gap-1 border-0 bg-transparent p-0 font-semibold text-inherit cursor-pointer hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                      >
                        {col.label}
                        <SortIcon size={12} aria-hidden="true" />
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
              {rowActions ? (
                <th
                  scope="col"
                  className="px-4 py-[10px] text-right font-semibold text-[var(--color-text-muted)] text-meta border-b border-solid border-border whitespace-nowrap"
                >
                  {rowActionsLabel}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className="p-5 text-center text-[var(--color-text-muted)]"
                >
                  <div className="flex flex-col items-center gap-[var(--space-2)]">
                    <span>{emptyText}</span>
                    {emptyAction}
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr
                  key={getRowId ? getRowId(row) : (cellValue(row, 'id') as string | number) || i}
                  className="border-b border-solid border-[var(--color-border-soft)] transition-colors duration-150 ease-out hover:bg-[rgba(255,255,255,0.02)]"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'py-3 px-4 text-text whitespace-nowrap',
                        alignClass[col.align ?? 'left'],
                      )}
                    >
                      {col.render ? col.render(row) : (cellValue(row, col.key) as React.ReactNode)}
                    </td>
                  ))}
                  {rowActions ? (
                    <td className="py-3 px-4 text-right whitespace-nowrap">{rowActions(row)}</td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {hasFooter ? (
        <div className="flex flex-wrap items-center justify-between gap-[var(--space-2)]">
          {resultLabel ? (
            <p role="status" className="m-0 text-meta text-[var(--color-text-muted)]">
              {resultLabel}
            </p>
          ) : (
            <span />
          )}
          {pagination}
        </div>
      ) : null}
    </div>
  );
}
