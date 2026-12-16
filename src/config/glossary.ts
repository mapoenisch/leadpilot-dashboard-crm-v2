// Auftrag 117 (Paket H): Fachkürzel bleiben sichtbar, bekommen aber eine verständliche Erklärung.
// Auftrag 185 (Welle 6): Glossar ausgebaut (ICP, SQL, MQL, ACV, KPI, CRM, SLA) und als zentrale
// Liste für das Header-Drawer verfügbar gemacht.
export const GLOSSARY: Readonly<Record<string, string>> = {
  ARR: 'ARR – Annual Recurring Revenue: jährlich wiederkehrender Umsatz aus Abos',
  MRR: 'MRR – Monthly Recurring Revenue: monatlich wiederkehrender Umsatz aus Abos',
  EBITDA: 'EBITDA – Ergebnis vor Zinsen, Steuern und Abschreibungen',
  CAC: 'CAC – Customer Acquisition Cost: Gesamtkosten pro Neukunde',
  LTV: 'LTV – Lifetime Value: Umsatz, den ein Kunde über die gesamte Laufzeit bringt',
  NRR: 'NRR – Net Revenue Retention: Umsatz der Bestandskunden im Vergleich zum Vorjahr',
  ACV: 'ACV – Annual Contract Value: jährlicher Vertragswert eines Kunden',
  CRM: 'CRM – Customer Relationship Management: Verwaltung von Kunden, Kontakten und Chancen',
  ICP: 'ICP – Ideal Customer Profile: das Wunschkundenprofil',
  KPI: 'KPI – Key Performance Indicator: zentrale Kennzahl für ein Ziel',
  MQL: 'MQL – Marketing Qualified Lead: vom Marketing qualifizierter Lead',
  SLA: 'SLA – Service Level Agreement: zugesagte Reaktions- oder Bearbeitungszeit',
  SQL: 'SQL – Sales Qualified Lead: vom Vertrieb qualifizierter Lead',
};

export interface GlossaryEntry {
  term: string;
  definition: string;
}

/** Alle Begriffe alphabetisch – Grundlage für das Glossar-Drawer im Header. */
export const GLOSSARY_ENTRIES: readonly GlossaryEntry[] = Object.entries(GLOSSARY)
  .map(([term, definition]) => ({ term, definition }))
  .sort((a, b) => a.term.localeCompare(b.term, 'de'));

// Längere Kürzel zuerst: Die Alternation bevorzugt dann mehrteilige Begriffe vor
// ihren Anfängen, falls später zusammengesetzte Kürzel dazukommen.
const TERM_PATTERN = new RegExp(
  `\\b(${Object.keys(GLOSSARY)
    .sort((a, b) => b.length - a.length)
    .join('|')})\\b`,
  'g',
);

export type TextPart = { text: string; term?: string };

/** Zerlegt einen Text so, dass Glossarbegriffe als eigene Teile mit `term` erscheinen. */
export function splitGlossaryTerms(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(TERM_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index) });
    parts.push({ text: match[0], term: match[0] });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
