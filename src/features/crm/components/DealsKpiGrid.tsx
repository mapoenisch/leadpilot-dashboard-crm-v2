import { Card } from '@/components/ui/Card';

export interface DealsKpiGridProps {
  countText: string;
  hasData: boolean;
  isError: boolean;
  page: number;
  pageSize: number;
  total: number;
  stageFilter: string;
  stageCount: number;
}

export function DealsKpiGrid({
  countText,
  hasData,
  isError,
  page,
  pageSize,
  total,
  stageFilter,
  stageCount,
}: DealsKpiGridProps) {
  const cards = [
    {
      t: 'Funnel Deals Gesamt',
      v: countText,
      n: 'Mandanten-geprüft',
      c: 'text-primary font-bold',
      f: true,
    },
    {
      t: 'Aktuelle Seite',
      v: isError || !hasData ? '–' : `${page} / ${Math.max(1, Math.ceil(total / pageSize))}`,
      n: `${pageSize} Deals pro Seite`,
      c: 'text-text font-semibold',
    },
    {
      t: 'Gewählte Vertriebsphase',
      v: stageFilter === 'ALL' ? 'Alle Vertriebsphasen' : stageFilter,
      n: `${stageCount} Vertriebsphasen definiert`,
      c: 'text-text font-semibold text-kpi-tile',
    },
    {
      t: 'Daten-Herkunft',
      v: 'Server Query',
      n: 'Edge Function / RLS geschützt',
      c: 'text-accent font-bold text-dash-title',
    },
  ];

  return (
    <div className="crm-v2-kpi-grid">
      {cards.map((k) => (
        <Card key={k.t} variant="glass" featured={Boolean(k.f)}>
          <div className="text-body-sm text-[var(--color-text-muted)]">{k.t}</div>
          <div className={`font-display text-kpi my-[4px] truncate ${k.c}`}>{k.v}</div>
          <div className="text-meta text-success">{k.n}</div>
        </Card>
      ))}
    </div>
  );
}
