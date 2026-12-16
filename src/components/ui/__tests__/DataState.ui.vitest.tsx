import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataState } from '../DataState';

describe('DataState (Auftrag 184)', () => {
  it('loading zeigt Status-Text für Screenreader und Skeleton-Zeilen', () => {
    const { container } = render(<DataState status="loading" skeletonRows={2} />);
    expect(screen.getByRole('status')).toHaveTextContent('Daten werden geladen …');
    expect(container.querySelectorAll('.skeleton')).toHaveLength(2);
  });

  it('empty zeigt Titel, Text und optionale Aktion', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <DataState
        status="empty"
        emptyTitle="Noch keine Teams"
        emptyText="Erstelle das erste Team."
        emptyAction={{ label: 'Team anlegen', onClick }}
      />,
    );
    expect(screen.getByText('Noch keine Teams')).toBeInTheDocument();
    expect(screen.getByText('Erstelle das erste Team.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Team anlegen' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('error zeigt optionalen Titel, Text und Retry-Button', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <DataState
        status="error"
        errorTitle="Laden fehlgeschlagen"
        errorText="Bitte später erneut versuchen."
        onRetry={onRetry}
      />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Laden fehlgeschlagen');
    expect(alert).toHaveTextContent('Bitte später erneut versuchen.');
    await user.click(screen.getByRole('button', { name: 'Erneut versuchen' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('ready rendert Kinder', () => {
    render(<DataState status="ready">Inhalt</DataState>);
    expect(screen.getByText('Inhalt')).toBeInTheDocument();
  });
});
