import React from 'react';
import { AlertTriangle, Database } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface ManagementChartStateProps {
  type: 'empty' | 'error' | 'loading';
  message?: string;
  sourceLabel?: string;
  height?: number;
  /** Auftrag 084: bietet im Fehlerzustand „Erneut versuchen“ an. */
  onRetry?: () => void;
}

export const ManagementChartState: React.FC<ManagementChartStateProps> = ({
  type,
  message,
  sourceLabel = 'Unternehmensdaten 2025',
  height = 240,
  onRetry,
}) => {
  const isError = type === 'error';
  const defaultMessage = isError
    ? 'Fehler beim Laden der Zeitreihendaten'
    : 'Keine validen Messdaten für diesen Zeitraum verfügbar';

  return (
    <div
      data-testid={`management-chart-${type}`}
      className="box-border flex w-full flex-col items-center justify-center rounded-[6px] border border-dashed border-[color-mix(in_srgb,var(--color-primary)_15%,transparent)] bg-[color-mix(in_srgb,var(--color-bg-deep)_40%,transparent)] p-[24px] text-center font-[family-name:var(--font-sans,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif)] text-[var(--color-text-muted)]"
      // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Geometrie (height-Prop des Aufrufers)
      style={{ height: `${height}px` }}
    >
      <div
        className={
          isError
            ? 'mb-[10px] flex h-[36px] w-[36px] items-center justify-center rounded-[50%] bg-[rgba(255,122,61,0.12)] text-[var(--color-accent)]'
            : 'mb-[10px] flex h-[36px] w-[36px] items-center justify-center rounded-[50%] bg-[rgba(0,217,198,0.08)] text-[var(--color-primary)]'
        }
      >
        {isError ? <AlertTriangle size={18} /> : <Database size={18} />}
      </div>

      <div
        className={`mb-[4px] text-body-sm font-semibold ${isError ? 'text-[var(--color-accent-soft-fill)]' : 'text-[var(--color-text)]'}`}
      >
        {message || defaultMessage}
      </div>

      <div className="text-badge text-[rgba(143,163,161,0.8)]">
        Ehrlicher Systemzustand ({sourceLabel}) — keine synthetischen Ersatzwerte
      </div>

      {isError && onRetry && (
        <Button variant="secondary" size="sm" className="mt-[12px]" onClick={onRetry}>
          Erneut versuchen
        </Button>
      )}
    </div>
  );
};
