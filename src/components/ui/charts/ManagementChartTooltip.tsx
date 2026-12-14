import React from 'react';
import { MANAGEMENT_CHART_THEME, formatManagementMetric } from './managementChartTheme';

export interface ManagementChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: unknown;
    color?: string;
    dataKey?: string;
    payload?: Record<string, unknown>;
  }>;
  label?: string;
  sourceLabel?: string;
  unit?: string;
  valueFormatter?: (val: number) => string;
}

export const ManagementChartTooltip: React.FC<ManagementChartTooltipProps> = ({
  active,
  payload,
  label,
  sourceLabel = 'Unternehmensdaten 2025',
  unit,
  valueFormatter = (val) => formatManagementMetric(val, unit),
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  // Auftrag 182: Fläche und Text sind themeabhängig (vorher fest dunkel + weiß).
  return (
    <div className="pointer-events-none min-w-[180px] rounded-[6px] border border-solid border-[color-mix(in_srgb,var(--color-primary)_20%,transparent)] bg-[var(--color-bg-deep)] px-[14px] py-[10px] font-[family-name:var(--font-sans,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif)] text-meta text-[var(--color-text)] [backdrop-filter:blur(12px)] [box-shadow:var(--shadow-modal)]">
      <div className="mb-[8px] flex items-center justify-between gap-[8px] border-0 border-b border-solid border-[color-mix(in_srgb,var(--color-primary)_12%,transparent)] pb-[6px]">
        <span className="font-bold tracking-[-0.01em]">{label}</span>
        {sourceLabel && (
          <span className="rounded-[3px] bg-[color-mix(in_srgb,var(--color-primary)_12%,transparent)] px-[5px] py-[1px] text-badge font-semibold uppercase tracking-[0.05em] text-[var(--color-primary)]">
            {sourceLabel}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-[6px]">
        {payload.map((entry, idx) => {
          const val = typeof entry.value === 'number' ? entry.value : Number(entry.value);
          const color = entry.color || MANAGEMENT_CHART_THEME.colors.primary;

          return (
            <div key={`item-${idx}`} className="flex items-center justify-between gap-[12px]">
              <div className="flex items-center gap-[6px]">
                <span
                  className="inline-block h-[8px] w-[8px] rounded-[2px]"
                  // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Farbe (Serienfarbe aus Recharts-Payload)
                  style={{
                    background: color,
                    boxShadow: `0 0 6px color-mix(in srgb, ${color} 40%, transparent)`,
                  }}
                />
                <span className="text-badge text-[var(--color-text-muted)]">
                  {entry.name || 'Wert'}
                </span>
              </div>
              <span className="font-bold tabular-nums">{valueFormatter(val)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
