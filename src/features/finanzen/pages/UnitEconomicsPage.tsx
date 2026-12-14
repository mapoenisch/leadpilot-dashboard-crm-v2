import {
  Clock,
  Coins,
  Gem,
  Megaphone,
  PieChart,
  Scale,
  ShieldCheck,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { UNIT, BUDGET, CHART_MRR26, CHART_CHURN26 } from '@/domain/finanzenData';
import { DataState } from '@/components/ui/DataState';
import {
  BarList,
  ChartFigure,
  Grid,
  PageHero,
  Panel,
  StatTile,
  splitValueHint,
  type Tone,
} from '@/components/pageKit';
import { ImagePage } from '@/components/imagePage';
import { DepthFlaechen } from '../components/DepthFlaechen';
import { WhatIfCockpit } from '../components/WhatIfCockpit';
import '../finanzenSeiten.css';

// 067I / G52: Echte Unit-Economics-Seite statt WebP — genau eine h1,
// Kennzahlen als Liste, Kostenstruktur als Balken mit Summary.
// Auftrag 068 / G66: Gestaltung nach v2.2.0-Vorlage (07-unit-economics-2026).
// Auftrag 097 (Paket G2, Welle 4): sichtbar ausgeliefert (HTML_PAGES). Titel wie im Original,
// MRR- und Churn-Verlauf als 3D-Flächen (Rückwand, Boden). Werte nach Faktenblatt v1.2 §14
// (Plan-MRR 34.320–51.667 €, das Original zeigt Illustrationswerte bis 200.000 €).
// Kostenstruktur GJ 2025 bleibt als zusätzlicher Inhalt der bisherigen Seite erhalten.
const ICONS: LucideIcon[] = [
  Megaphone,
  Coins,
  TrendingUp,
  Gem,
  Scale,
  Clock,
  PieChart,
  Users,
  ShieldCheck,
];
const FARBEN: Record<string, string> = {
  'var(--color-accent)': 'var(--color-accent)',
  'var(--color-primary-hover)': 'color-mix(in srgb, var(--color-primary) 45%, white)',
};
const farbeVon = (color: string | undefined): string =>
  (color ? FARBEN[color] : undefined) ?? 'var(--color-primary)';

function euroToNumber(text: string): number {
  const cleaned = text.replace(/[^0-9]/g, '');
  return cleaned ? Number(cleaned) : 0;
}

function UnitEconomicsPageHtml() {
  const ready = UNIT.metrics.length > 0;
  const kosten = BUDGET.allocations.map((item, index) => ({
    label: item.area,
    value: euroToNumber(item.budget),
    display: item.budget,
    note: `(${item.share})`,
    tone: (index === 0 ? 'cyan' : index === 2 ? 'orange' : 'mint') as Tone,
  }));
  const nachBudget = [...BUDGET.allocations].sort(
    (a, b) => euroToNumber(b.budget) - euroToNumber(a.budget),
  );
  const groesste = nachBudget[0];
  const naechste = nachBudget[1];
  const kostenSummary =
    `Der ${groesste?.area} dominiert mit ${groesste?.budget} und ${groesste?.share}, ` +
    `gefolgt von ${naechste?.area} mit ${naechste?.budget}.`;

  const mrr = CHART_MRR26.datasets;
  const mrrGesamt = mrr[0]?.data ?? [];
  const mrrSummary =
    `${mrr[0]?.label ?? 'Gesamt-MRR'} steigt von ${(mrrGesamt[0] ?? 0).toLocaleString('de-DE')} Euro ` +
    `(${CHART_MRR26.labels[0]}) auf ${(mrrGesamt[mrrGesamt.length - 1] ?? 0).toLocaleString('de-DE')} Euro ` +
    `(${CHART_MRR26.labels[CHART_MRR26.labels.length - 1]}).`;

  const churn = CHART_CHURN26.datasets;
  const letztes = CHART_CHURN26.labels.length - 1;
  const prozent = (wert: number | undefined) => `${(wert ?? 0).toLocaleString('de-DE')} %`;
  const churnSummary =
    `${churn[0]?.label ?? 'Account-Churn'} sinkt von ${prozent(churn[0]?.data[0])} auf ` +
    `${prozent(churn[0]?.data[letztes])}, ${churn[1]?.label ?? 'Trial-to-Paid'} steigt von ` +
    `${prozent(churn[1]?.data[0])} auf ${prozent(churn[1]?.data[letztes])} ` +
    `(${CHART_CHURN26.labels[0]} bis ${CHART_CHURN26.labels[letztes]}).`;

  return (
    <div className="pk-page finanz-seite" data-ruhig="true" data-page-key="finance-unit-economics">
      <PageHero
        eyebrow="Finanzen"
        title="Unit Economics & SaaS-Kernmetriken 2025"
        subtitle="SaaS-Wirtschaftlichkeitskennzahlen und Projektionen."
        pills={['SaaS Unit Economics', 'Projektion 2026']}
      />
      <DataState status={ready ? 'ready' : 'empty'} emptyText="Keine Unit-Economics erfasst.">
        <section aria-label="Kernmetriken">
          <h2 className="sr-only">Kernmetriken</h2>
          <ul className="pk-grid" data-cols="4">
            {UNIT.metrics.map((metric, index) => {
              const [wert, hinweis] = splitValueHint(metric.val);
              return (
                <li key={metric.label}>
                  <StatTile
                    label={metric.label}
                    value={wert}
                    hint={hinweis}
                    icon={ICONS[index % ICONS.length]}
                  />
                </li>
              );
            })}
          </ul>
        </section>
        <Grid cols="2">
          <Panel
            title="MRR-Projektion 2026 (€)"
            badge="Finanzmodell 2026"
            subtitle="Monatliche MRR-Entwicklung für 2026"
          >
            <ChartFigure title="MRR-Projektion 2026" summary={mrrSummary}>
              <DepthFlaechen
                idPrefix="ue-mrr"
                regionLabel="MRR-Projektion 2026, waagerecht scrollbar"
                labels={CHART_MRR26.labels}
                series={mrr.map((set) => ({
                  name: set.label,
                  values: set.data,
                  color: farbeVon(set.color),
                  area: 'fill' in set && set.fill === true,
                }))}
                datenTabelle={(wert) => `${wert.toLocaleString('de-DE')} €`}
              />
            </ChartFigure>
          </Panel>
          <Panel
            title="Churn- & Trial-Entwicklung 2026 (%)"
            badge="Unit Economics"
            subtitle="Entwicklung der Abwanderungs- und Testraten"
          >
            <ChartFigure title="Churn- und Trial-Entwicklung 2026" summary={churnSummary}>
              <DepthFlaechen
                idPrefix="ue-churn"
                regionLabel="Churn- und Trial-Entwicklung 2026, waagerecht scrollbar"
                labels={CHART_CHURN26.labels}
                series={churn.map((set) => ({
                  name: set.label,
                  values: set.data,
                  color: farbeVon(set.color),
                  area: 'fill' in set && set.fill === true,
                }))}
                datenTabelle={(wert) => prozent(wert)}
              />
            </ChartFigure>
          </Panel>
        </Grid>
        <Panel title={BUDGET.title} badge="GJ 2025" subtitle="Anteile an den Gesamtkosten">
          <ChartFigure title={BUDGET.title} summary={kostenSummary}>
            <BarList items={kosten} />
          </ChartFigure>
        </Panel>
        <WhatIfCockpit />
      </DataState>
    </div>
  );
}

// Auftrag 069 / G67: Original-WebP aus v2.2.0, v2.3.1-Inhalt als Textschicht
// (Schalter `PAGE_PRESENTATION` in src/config/pagePresentation.ts).
export function UnitEconomicsPage() {
  return (
    <ImagePage page="finance-unit-economics">
      <UnitEconomicsPageHtml />
    </ImagePage>
  );
}
