import { Fragment, type ReactNode } from 'react';
import { GLOSSARY, splitGlossaryTerms } from '@/config/glossary';

// Auftrag 117: Fachkürzel in Seitenkopf-Texten mit Erklärung (abbr/title) auszeichnen.
export function GlossaryText({ children }: { children: ReactNode }) {
  if (typeof children !== 'string') return <>{children}</>;
  return (
    <>
      {splitGlossaryTerms(children).map((part, index) =>
        part.term ? (
          <abbr key={index} title={GLOSSARY[part.term]}>
            {part.text}
          </abbr>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Auftrag 185: einzelnes Kürzel mit Glossar-Erklärung – für Badges, Status-Chips und
 * kurze Labels, in denen kein ganzer Satz zerlegt werden soll. Unbekannte Begriffe
 * bleiben unverändert als Klartext stehen.
 */
export function GlossaryTerm({ term, children }: { term: string; children?: ReactNode }) {
  const definition = GLOSSARY[term];
  const label = children ?? term;
  if (!definition) return <>{label}</>;
  return (
    <abbr title={definition} className="cursor-help no-underline">
      {label}
    </abbr>
  );
}
