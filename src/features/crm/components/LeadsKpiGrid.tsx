import { GlossaryTerm } from '@/components/pageKit/GlossaryText';
import { Card } from '@/components/ui/Card';

export interface LeadsKpiGridProps {
  countText: string;
  isAudit: boolean;
  isError: boolean;
  hasData: boolean;
  page: number;
  pageSize: number;
  total: number;
  confLabel: string;
}

export function LeadsKpiGrid({
  countText,
  isAudit,
  isError,
  hasData,
  page,
  pageSize,
  total,
  confLabel,
}: LeadsKpiGridProps) {
  const kpis = [
    {
      t: 'Gefundene Datensätze',
      v: countText,
      n: isAudit ? 'Im Audit-Tab keine Listenabfrage' : 'Mandanten-geprüft',
      c: 'text-primary font-bold',
      f: true,
    },
    {
      t: 'Aktuelle Seite',
      v:
        isAudit || isError || !hasData
          ? '–'
          : `${page} / ${Math.max(1, Math.ceil(total / pageSize))}`,
      n: `${pageSize} pro Seite`,
      c: 'text-text font-semibold',
    },
    {
      t: 'Aktiver Tab',
      v: isAudit ? 'Audit' : confLabel,
      n: 'Serverseitig abgefragt',
      c: 'text-text font-semibold text-kpi-tile',
    },
    {
      t: 'Lead-Scoring',
      v: (
        <>
          🔥 <GlossaryTerm term="ICP">ICP</GlossaryTerm>-Scoring aktiv
        </>
      ),
      n: 'BANT-Qualifizierung bereit',
      c: 'text-success text-dash-title',
    },
  ];

  return (
    <div className="crm-v2-kpi-grid">
      {kpis.map((k) => (
        <Card key={k.t} variant="glass" featured={Boolean(k.f)}>
          <div className="text-body-sm text-[var(--color-text-muted)]">{k.t}</div>
          <div className={`font-display text-kpi my-[4px] truncate ${k.c}`}>{k.v}</div>
          <div className="text-meta text-success">{k.n}</div>
        </Card>
      ))}
    </div>
  );
}
