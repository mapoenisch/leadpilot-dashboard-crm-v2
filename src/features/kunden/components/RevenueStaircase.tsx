import React from 'react';
import { SEGMENTE, CHART_SEGMENT } from '../../../domain/kundenData';

export const RevenueStaircase: React.FC = () => {
  const row0 = SEGMENTE.rows[0];
  const row1 = SEGMENTE.rows[1];
  const row2 = SEGMENTE.rows[2];
  const row3 = SEGMENTE.rows[3];
  const dataset = CHART_SEGMENT.datasets[0];

  if (!row0 || !row1 || !row2 || !row3 || !dataset) {
    return null;
  }

  const [data0, data1, data2, data3] = dataset.data;
  const [color0, color1, color2, color3] = dataset.colors;

  if (
    data0 === undefined ||
    data1 === undefined ||
    data2 === undefined ||
    data3 === undefined ||
    !color0 ||
    !color1 ||
    !color2 ||
    !color3
  ) {
    return null;
  }

  // Sortiert für den kumulativen Treppenaufbau von klein nach groß:
  // Agenturen (42.000 €) -> Großhandel (78.960 €) -> IT/Software (112.320 €) -> Maschinenbau (178.560 €)
  // Auftrag 185 (Welle 6): kumulierte Stufen aus den Segmentdaten berechnen statt
  // zweiter hart codierter ARR-Werte. Die Summe entspricht der Referenzbasis 2025.
  const totalArr = data3 + data2 + data1 + data0;
  const steps = [
    {
      name: 'Agenturen',
      branche: row3.branche,
      anteil: row3.anteil, // 15 %
      kunden: '10 Kunden',
      arr: data3, // 42000
      color: color3, // var(--color-accent-hover)
      kumuliertArr: data3,
    },
    {
      name: 'Großhandel',
      branche: row2.branche,
      anteil: row2.anteil, // 21 %
      kunden: '14 Kunden',
      arr: data2, // 78960
      color: color2, // var(--color-accent)
      kumuliertArr: data3 + data2,
    },
    {
      name: 'IT / Software',
      branche: row1.branche,
      anteil: row1.anteil, // 27 %
      kunden: '18 Kunden',
      arr: data1, // 112320
      color: color1, // var(--color-primary-hover)
      kumuliertArr: data3 + data2 + data1,
    },
    {
      name: 'Maschinenbau',
      branche: row0.branche,
      anteil: row0.anteil, // 36 %
      kunden: '24 Kunden',
      arr: data0, // 178560
      color: color0, // var(--color-primary)
      kumuliertArr: totalArr,
    },
  ];

  return (
    <section
      className="facelift-revenue-staircase box-border w-full rounded-lg border border-solid border-border bg-surface px-[var(--space-5,20px)] py-[var(--space-4,16px)] flex flex-col gap-[var(--space-4,16px)] [overflow-wrap:anywhere]"
      aria-label="Umsatz-Staffel Branchensegmente"
    >
      <style>{`
        @media (max-width: 600px) {
          .facelift-revenue-staircase {
            padding: 12px 10px !important;
          }
          .staircase-steps-container {
            grid-template-columns: 1fr !important;
          }
          .staircase-step-card {
            padding: 10px 8px !important;
          }
        }
      `}</style>
      {/* Header */}
      <div className="staircase-header flex justify-between items-start flex-wrap gap-[8px]">
        <div>
          <div className="flex items-center gap-[8px] flex-wrap">
            <span className="inline-flex items-center rounded border border-solid border-[rgba(0,217,198,0.25)] bg-[rgba(0,217,198,0.12)] text-primary text-badge font-bold tracking-[0.04em] uppercase px-[8px] py-[2px]">
              UMSATZ-STAFFEL
            </span>
            <span className="text-meta text-[var(--color-text-muted)]">
              Kumulativer ARR-Stufenaufbau der Branchensegmente
            </span>
          </div>
          <h4 className="staircase-heading font-display text-[1.05rem] font-bold text-text mt-[4px] mb-0 mr-0 ml-0">
            Stufenweiser Aufbau des Gesamt-ARR (Referenzbasis 2025:{' '}
            {totalArr.toLocaleString('de-DE')} €)
          </h4>
        </div>

        <div className="rounded-[6px] border border-solid border-[rgba(0,217,198,0.25)] bg-[rgba(0,217,198,0.08)] text-right px-[10px] py-[4px]">
          <span className="block text-badge text-[var(--color-text-muted)]">
            Gesamtsumme ARR (Referenzbasis 2025)
          </span>
          <strong className="font-display text-body text-primary">
            {totalArr.toLocaleString('de-DE')} €
          </strong>
        </div>
      </div>

      {/* Visuelle Treppen-Staffel (4 Stufen mit Stufenhöhe und Fortschrittsbalken) */}
      <div className="staircase-steps-container grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-[12px] min-w-0 box-border">
        {steps.map((step, idx) => {
          const stepPercent = Math.round((step.kumuliertArr / totalArr) * 100);

          return (
            <div
              key={idx}
              className={`staircase-step-card staircase-step-${idx + 1} rounded-[8px] bg-surface flex flex-col gap-[8px] box-border min-w-0 [overflow-wrap:anywhere] px-[14px] py-[12px]`}
              // G39 Welle 2: Kartenrahmen in Stufenfarbe (Domain-Daten) —
              // als Klasse nicht darstellbar (Entscheidung 2).
              // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Farbe (Stufenfarbe aus Daten), siehe Auftrag 055 Entscheidung 2
              style={{
                border: `1px solid color-mix(in srgb, ${step.color} 25%, transparent)`,
                borderTop: `3px solid ${step.color}`,
              }}
            >
              {/* Stufen-Header */}
              <div className="flex justify-between items-center flex-wrap gap-[4px]">
                <span
                  className="text-badge font-bold rounded px-[6px] py-[2px]"
                  // G39 Welle 2: Badge in Stufenfarbe (Domain-Daten).
                  // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Farbe (Stufenfarbe aus Daten), siehe Auftrag 055 Entscheidung 2
                  style={{
                    backgroundColor: `color-mix(in srgb, ${step.color} 12.5%, transparent)`,
                    color: step.color,
                  }}
                >
                  Stufe 0{idx + 1}
                </span>
                <span className="text-badge text-[var(--color-text-muted)]">
                  Kundenanteil: {step.anteil}
                </span>
              </div>

              {/* Name & Kunden */}
              <div>
                <h5 className="font-bold text-body-sm text-text mt-[2px] mb-0 mr-0 ml-0">
                  {step.name}
                </h5>
                <span className="text-meta text-[var(--color-text-muted)]">{step.kunden}</span>
              </div>

              {/* Segmentbeitrag */}
              <div className="border-0 border-t border-solid border-[var(--color-border-soft,rgba(255,255,255,0.06))] flex justify-between items-baseline flex-wrap gap-[4px] pt-[4px]">
                <span className="text-badge text-[var(--color-text-muted)]">Segmentbeitrag:</span>
                <strong
                  className="text-body-sm"
                  // G39 Welle 2: Wert in Stufenfarbe (Domain-Daten).
                  // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Farbe (Stufenfarbe aus Daten), siehe Auftrag 055 Entscheidung 2
                  style={{ color: step.color }}
                >
                  +{step.arr.toLocaleString('de-DE')} €
                </strong>
              </div>

              {/* Kumulierter ARR */}
              <div className="flex justify-between items-baseline flex-wrap gap-[4px]">
                <span className="text-badge text-[var(--color-text-muted)]">Kumulierter ARR:</span>
                <strong className="font-display text-sm text-text">
                  {step.kumuliertArr.toLocaleString('de-DE')} €
                </strong>
              </div>

              {/* Fortschrittsbalken zum Gesamt-ARR */}
              <div className="w-full h-[4px] rounded-[2px] overflow-hidden mt-[2px] bg-[rgba(255,255,255,0.08)]">
                <div
                  className="h-full rounded-[2px]"
                  // G39 Welle 2: Balkenbreite (berechnet) + Farbe (Daten).
                  // eslint-disable-next-line react/forbid-dom-props -- Laufzeit-Geometrie/Farbe (kumulierter Anteil), siehe Auftrag 055 Entscheidung 2
                  style={{
                    width: `${stepPercent}%`,
                    backgroundColor: step.color,
                  }}
                />
              </div>
              <span className="text-badge text-right text-[var(--color-text-muted)]">
                {stepPercent} % vom Gesamt-ARR
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
