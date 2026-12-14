// Executive Dashboard V2 (Auftrag 165 / P12, Auftrag 175 B5):
// Ausgelagerte Aktionsleiste der Top-Bar.
// Im Editor: Undo/Redo, Menü „Mehr“ (Kiosk, Report, Versionen), Vorschau, Inspector, Abbrechen, Speichern.
// In der Leseansicht: nur Report und „Bearbeiten“ (Stift-Icon).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  Eye,
  History,
  MoreHorizontal,
  PanelRight,
  Pencil,
  Printer,
  Save,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { UndoRedoGroup } from './UndoRedoGroup';

export interface EditorTopBarActionsV2Props {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isPreviewMode: boolean;
  onTogglePreviewMode: () => void;
  isInspectorOpen?: boolean;
  onToggleInspector?: () => void;
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => Promise<boolean> | void;
  onCancel: () => void;
  readOnly?: boolean;
  onOpenVersions?: () => void;
  /** Auftrag 172: Report drucken/PDF (auch Leseansicht) */
  onOpenReport?: () => void;
  /** Auftrag 175 (B5): Kiosk-Einstieg im Menü „Mehr“ */
  kioskSlot?: ReactNode;
}

export function EditorTopBarActionsV2({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isPreviewMode,
  onTogglePreviewMode,
  isInspectorOpen = true,
  onToggleInspector,
  isDirty,
  isSaving,
  onSave,
  onCancel,
  readOnly = false,
  onOpenVersions,
  onOpenReport,
  kioskSlot,
}: EditorTopBarActionsV2Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  const showEditorControls = !isPreviewMode && !readOnly;
  const hasMoreItems = Boolean(kioskSlot || onOpenReport || onOpenVersions);

  return (
    <div
      data-testid="editor-top-bar-actions"
      className="flex min-w-0 max-w-full flex-wrap xl:flex-nowrap items-center justify-end gap-1.5"
    >
      {showEditorControls && (
        <UndoRedoGroup canUndo={canUndo} canRedo={canRedo} onUndo={onUndo} onRedo={onRedo} />
      )}

      {readOnly && kioskSlot}

      {readOnly && onOpenVersions && (
        <button
          type="button"
          data-testid="editor-open-versions"
          onClick={onOpenVersions}
          className="flex h-8 items-center gap-1.5 rounded border border-[var(--color-border)] bg-surface px-2.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-text transition-colors"
          title="Versionshistorie anzeigen"
          aria-label="Versionen"
        >
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Versionen</span>
        </button>
      )}

      {(isPreviewMode || readOnly) && onOpenReport && (
        <button
          type="button"
          data-testid="editor-open-report"
          onClick={onOpenReport}
          className="flex h-8 items-center gap-1.5 rounded border border-[var(--color-border)] bg-surface px-2.5 text-xs font-medium text-[var(--color-text-soft)] hover:text-text transition-colors"
          title="Report drucken oder als PDF speichern"
          aria-label="Report"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Report</span>
        </button>
      )}

      {/* Menü „Mehr“ (Kiosk, Report, Versionen) für einzeiligen Desktop-Kopf im Editor */}
      {showEditorControls && hasMoreItems && (
        <div ref={moreRef} className="relative">
          <button
            ref={moreButtonRef}
            type="button"
            data-testid="editor-more-menu-button"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
            className="flex h-8 items-center gap-1 rounded border border-[var(--color-border)] bg-surface px-2 text-xs font-medium text-[var(--color-text-soft)] hover:text-text transition-colors"
            title="Weitere Aktionen (Kiosk, Report, Versionen)"
            aria-label="Mehr"
          >
            <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Mehr</span>
            <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
          </button>

          {moreOpen && (
            <div
              role="menu"
              data-testid="editor-more-menu"
              className="absolute right-0 top-full z-50 mt-1.5 flex min-w-[180px] origin-top-right flex-col gap-1 rounded-lg border border-[var(--color-border)] bg-background-deep p-1.5 shadow-xl"
            >
              {kioskSlot && (
                <div className="[&>button]:w-full [&>button]:justify-start [&>button]:border-0 [&>button]:bg-transparent [&>button:hover]:bg-surface-raised">
                  {kioskSlot}
                </div>
              )}
              {onOpenReport && (
                <button
                  type="button"
                  role="menuitem"
                  data-testid="editor-open-report"
                  onClick={() => {
                    setMoreOpen(false);
                    moreButtonRef.current?.focus();
                    onOpenReport();
                  }}
                  className="flex h-8 w-full items-center gap-2 rounded px-2.5 text-left text-xs font-medium text-[var(--color-text-soft)] hover:bg-surface-raised hover:text-text transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Report</span>
                </button>
              )}
              {onOpenVersions && (
                <button
                  type="button"
                  role="menuitem"
                  data-testid="editor-open-versions"
                  onClick={() => {
                    setMoreOpen(false);
                    moreButtonRef.current?.focus();
                    onOpenVersions();
                  }}
                  className="flex h-8 w-full items-center gap-2 rounded px-2.5 text-left text-xs font-medium text-[var(--color-text-soft)] hover:bg-surface-raised hover:text-text transition-colors"
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Versionen</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Vorschau- / Bearbeiten-Schalter (bleibt eingehängt für Fokus-Erhalt) */}
      {!readOnly && (
        <button
          type="button"
          data-testid="preview-mode-button"
          onClick={onTogglePreviewMode}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded border px-2.5 text-xs font-medium transition-colors',
            isPreviewMode
              ? 'border-primary/50 bg-primary/20 text-primary hover:bg-primary/30'
              : 'border-[var(--color-border)] bg-surface text-[var(--color-text-muted)] hover:text-text',
          )}
          title={
            isPreviewMode
              ? 'Zurück in den Dashboard-Editor wechseln'
              : 'Reine Dashboard-Vorschau ohne Hilfselemente umschalten'
          }
          aria-label={isPreviewMode ? 'Bearbeiten' : 'Vorschau'}
        >
          {isPreviewMode ? (
            <>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bearbeiten</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Vorschau</span>
            </>
          )}
        </button>
      )}

      {/* Inspector Toggle Button */}
      {showEditorControls && onToggleInspector && (
        <button
          type="button"
          data-testid="toggle-inspector-button"
          onClick={onToggleInspector}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded border transition-colors',
            isInspectorOpen
              ? 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20'
              : 'border-[var(--color-border)] bg-surface text-[var(--color-text-muted)] hover:text-text',
          )}
          title={isInspectorOpen ? 'Inspector einklappen' : 'Inspector einblenden'}
          aria-label="Inspector umschalten"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      )}

      {/* Abbrechen */}
      {showEditorControls && (
        <Button
          type="button"
          data-testid="cancel-button"
          variant="secondary"
          size="sm"
          onClick={onCancel}
          title="Abbrechen"
          aria-label="Abbrechen"
          className="h-8 gap-1 border-[var(--color-border)] text-xs"
        >
          <X className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Abbrechen</span>
        </Button>
      )}

      {/* Speichern */}
      {showEditorControls && (
        <Button
          type="button"
          data-testid="save-button"
          variant="primary"
          size="sm"
          disabled={!isDirty || isSaving}
          onClick={onSave}
          className="h-8 gap-1.5 text-xs font-semibold"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{isSaving ? 'Speichern…' : 'Speichern'}</span>
        </Button>
      )}
    </div>
  );
}
