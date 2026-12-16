import { useId, type ReactNode } from 'react';
import { PageHero } from '@/components/pageKit/PageHero';
// Auftrag 184 / Review #255 (P2): Der direkte PageHero-Import umgeht den
// PageKit-Einstieg (einzige Importstelle von `pageKit.css`). Die Arbeitsseiten
// müssen die pk-*-Styles selbst mitladen, sonst sind sie bei direktem Aufruf
// (ohne vorherigen Besuch einer Inhaltsseite) ungestylt.
import '@/components/pageKit/pageKit.css';
import { cn } from '@/lib/utils';

// Auftrag 184 (Welle 5): gemeinsame Seiten-Grammatik für Arbeits-/Operate-Seiten.
// Nutzt denselben Hero und dieselben `pk-*`-Tokens wie die Inhaltsseiten (PageKit),
// damit Admin-, Dashboard- und Inhaltsseiten identisch aussehen und sich identisch
// für Screenreader verhalten (genau eine h1, per aria-labelledby referenziert).
export interface PageShellProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  testId?: string;
  className?: string;
  titleId?: string;
}

export function PageShell({
  title,
  eyebrow,
  description,
  actions,
  children,
  testId,
  className,
  titleId,
}: PageShellProps) {
  const generatedId = useId();
  const headingId = titleId ?? `page-title-${generatedId}`;

  return (
    <section
      data-testid={testId}
      aria-labelledby={headingId}
      className={cn('pk-page mx-auto w-full max-w-[1200px]', className)}
    >
      <PageHero
        eyebrow={eyebrow}
        title={title}
        subtitle={description}
        actions={actions}
        titleId={headingId}
        glossary={false}
      />
      {children}
    </section>
  );
}
