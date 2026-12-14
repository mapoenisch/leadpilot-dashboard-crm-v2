// Auftrag 175 (B5): Mobiles Filter-Sheet für die Kopfleiste bei Smartphone-Breiten.
import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useModalA11y } from '../versions/useModalA11y';

export interface MobileFilterSheetV2Props {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function MobileFilterSheetV2({ open, onClose, children }: MobileFilterSheetV2Props) {
  const sheetRef = useModalA11y<HTMLDivElement>({ isOpen: open, onClose });

  useEffect(() => {
    if (!open || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    if (mq.matches) {
      onClose();
      return;
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) onClose();
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filter & Zeitpunkt"
      data-testid="mobile-filters-sheet"
      className="fixed inset-0 z-50 flex items-end md:hidden"
    >
      <button
        type="button"
        aria-label="Filter schließen"
        onClick={onClose}
        className="absolute inset-0 bg-surface-glass backdrop-blur-sm cursor-default"
      />
      <div
        ref={sheetRef}
        tabIndex={-1}
        className="relative z-10 w-full rounded-t-2xl border-t border-[var(--color-border)] bg-[var(--color-bg-deep)] p-4 shadow-2xl space-y-3 outline-hidden"
      >
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-sm font-semibold text-text">Filter &amp; Zeitpunkt</h2>
          <button
            type="button"
            data-testid="mobile-filters-close"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded border border-[var(--color-border)] bg-surface text-[var(--color-text-muted)] hover:text-text"
            aria-label="Filter schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-2.5 [&>select]:w-full">{children}</div>
      </div>
    </div>
  );
}
