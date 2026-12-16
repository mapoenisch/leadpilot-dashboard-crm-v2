import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageShell } from '../PageShell';

describe('PageShell', () => {
  it('rendert genau eine h1 und verknüpft sie per aria-labelledby mit der Sektion', () => {
    render(
      <PageShell title="Mitgliederverwaltung" eyebrow="Administration" testId="page-shell">
        <p>Inhalt</p>
      </PageShell>,
    );

    const heading = screen.getByRole('heading', { level: 1, name: 'Mitgliederverwaltung' });
    const section = screen.getByTestId('page-shell');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(section).toHaveAttribute('aria-labelledby', heading.id);
    expect(screen.getByText('Administration')).toBeInTheDocument();
    expect(screen.getByText('Inhalt')).toBeInTheDocument();
  });

  it('nutzt eine übergebene titleId und rendert Beschreibung und Aktionen', () => {
    render(
      <PageShell
        title="Audit-Log"
        titleId="audit-title"
        description="Unveränderliches Protokoll."
        actions={<button type="button">Aktualisieren</button>}
      />,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('id', 'audit-title');
    expect(screen.getByText('Unveränderliches Protokoll.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aktualisieren' })).toBeInTheDocument();
  });
});
