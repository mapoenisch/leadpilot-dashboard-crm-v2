import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { GlossaryText } from './GlossaryText';

// Auftrag 068 / G66: Seitenkopf der Inhaltsseiten nach v2.2.0-Vorlage —
// Eyebrow (Bereich), genau eine h1, Untertitel, Pills (erste aktiv leuchtend).
export interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  pills?: string[];
  /** Auftrag 099: Symbole vor den Pills (gleiche Reihenfolge wie `pills`), wie im Original-WebP. */
  pillIcons?: LucideIcon[];
  /** Pills rechts neben dem Titel (z. B. Registerangaben). */
  asidePills?: string[];
  /** Welche aside-Pill leuchtet: Standard die letzte; Auftrag 095: „first“ für die Jahres-Highlights. */
  asideActive?: 'first' | 'last';
  /** Auftrag 184: Aktionen (Buttons) rechts im Hero – gemeinsame Grammatik mit den Arbeitsseiten. */
  actions?: ReactNode;
  /** Auftrag 184: stabile ID der h1 für `aria-labelledby` der Seitenhülle. */
  titleId?: string;
  /** Auftrag 184: Glossar-Markierung im Untertitel; Standard `true` (Inhaltsseiten unverändert). */
  glossary?: boolean;
}

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span className="pk-pill" data-active={active ? 'true' : undefined}>
      {children}
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  pills = [],
  pillIcons = [],
  asidePills = [],
  asideActive = 'last',
  actions,
  titleId,
  glossary = true,
}: PageHeroProps) {
  const subtitleContent = subtitle ? (
    glossary ? (
      <GlossaryText>{subtitle}</GlossaryText>
    ) : (
      subtitle
    )
  ) : null;
  return (
    <header className="pk-hero" data-testid="page-hero">
      <div className="pk-hero__text">
        {eyebrow ? <p className="pk-eyebrow">{eyebrow}</p> : null}
        <h1 className="pk-title" id={titleId}>
          {title}
        </h1>
        {subtitleContent ? <p className="pk-subtitle">{subtitleContent}</p> : null}
        {pills.length > 0 ? (
          <div className="pk-pills">
            {pills.map((pill, index) => {
              const Icon = pillIcons[index];
              return (
                <Pill key={pill} active={index === 0}>
                  {Icon ? <Icon size={16} aria-hidden="true" /> : null}
                  <GlossaryText>{pill}</GlossaryText>
                </Pill>
              );
            })}
          </div>
        ) : null}
      </div>
      {asidePills.length > 0 || actions ? (
        actions ? (
          <div className="pk-hero__aside">
            {asidePills.length > 0 ? (
              <div className="pk-pills">
                {asidePills.map((pill, index) => (
                  <Pill
                    key={pill}
                    active={index === (asideActive === 'first' ? 0 : asidePills.length - 1)}
                  >
                    <GlossaryText>{pill}</GlossaryText>
                  </Pill>
                ))}
              </div>
            ) : null}
            <div className="pk-hero__actions">{actions}</div>
          </div>
        ) : (
          <div className="pk-pills">
            {asidePills.map((pill, index) => (
              <Pill
                key={pill}
                active={index === (asideActive === 'first' ? 0 : asidePills.length - 1)}
              >
                <GlossaryText>{pill}</GlossaryText>
              </Pill>
            ))}
          </div>
        )
      ) : null}
    </header>
  );
}
