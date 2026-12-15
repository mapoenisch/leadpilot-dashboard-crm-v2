import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from '../Sidebar';

describe('Sidebar', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders categories and navigation items in desktop mode', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={false} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Dashboard-CRM/i)).toBeInTheDocument();
    expect(screen.queryByText(/Enterprise/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Übersicht/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^CRM/ })).toBeInTheDocument();
    expect(screen.getByTestId('nav-item-s-live-simulation')).toHaveTextContent('Live-Simulation');
    expect(screen.getByTestId('nav-item-s-live-simulation').textContent).not.toContain('⚡');
  });

  it('toggles category expansion on click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={false} />
      </MemoryRouter>,
    );

    const uebersichtBtn = screen.getByRole('button', { name: /Übersicht/i });
    expect(uebersichtBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(uebersichtBtn);
    expect(uebersichtBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('returns null when isMobile is true and isMobileDrawerOpen is false', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={true} isMobileDrawerOpen={false} />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders mobile drawer and calls onCloseMobileDrawer on close button or escape', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={true} isMobileDrawerOpen={true} onCloseMobileDrawer={handleClose} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('dialog', { name: 'Hauptnavigation' })).toBeInTheDocument();

    const buttons = screen.getAllByRole('button', { name: 'Menü schließen' });
    const closeBtn = buttons[1] || buttons[0]!;
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});

describe('Sidebar – Gruppierung (Auftrag 111)', () => {
  it('zeigt die Gruppen in Aufgabenreihenfolge und behält alle Bereiche', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={false} />
      </MemoryRouter>,
    );

    const groups = screen.getAllByRole('group');
    expect(groups.map((g) => g.getAttribute('aria-labelledby'))).toEqual([
      'nav-section-arbeit',
      'nav-section-zahlen',
      'nav-section-wissen',
    ]);
    const arbeit = screen.getByRole('group', { name: 'Tägliche Arbeit' });
    expect(
      within(arbeit).getByRole('button', { name: /Vertrieb & Marketing/ }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Unternehmenswissen' })).getByRole('button', {
        name: /Recht & Gründung/,
      }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('filtert Navigationspunkte über alle Kategorien und zeigt leeren Zustand bei 0 Treffern', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={false} />
      </MemoryRouter>,
    );

    const filterInput = screen.getByTestId('sidebar-nav-filter');
    await user.type(filterInput, 'Gewinn');
    expect(screen.getByTestId('nav-item-s-guv')).toBeInTheDocument();
    expect(screen.queryByTestId('nav-item-s-exec')).not.toBeInTheDocument();

    await user.clear(filterInput);
    await user.type(filterInput, 'zzzz-nicht-vorhanden');
    expect(screen.getByTestId('sidebar-nav-filter-empty')).toHaveTextContent(
      'Keine Einträge für „zzzz-nicht-vorhanden“.',
    );

    await user.click(screen.getByTestId('sidebar-nav-filter-clear'));
    expect(filterInput).toHaveValue('');
    expect(screen.getByTestId('nav-item-s-exec')).toBeInTheDocument();
  });

  it('zeigt Zuletzt besucht aus localStorage (ohne aktuelle Route) und erlaubt Leeren', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'leadpilot-recent-routes',
      JSON.stringify(['s-deals', 's-kampagne-internal', 's-exec']),
    );

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile={false} />
      </MemoryRouter>,
    );

    const recentSection = screen.getByTestId('sidebar-recent-section');
    expect(within(recentSection).getByTestId('quick-nav-item-s-deals')).toHaveTextContent(
      'Deal Pipeline',
    );
    const materialsQuickLink = within(recentSection).getByTestId(
      'quick-nav-item-s-kampagne-internal',
    );
    expect(materialsQuickLink).toHaveTextContent('Originalmaterialien & Decks');
    expect(materialsQuickLink.textContent).not.toContain('📁');
    expect(within(recentSection).queryByTestId('quick-nav-item-s-exec')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('sidebar-recent-clear'));
    expect(screen.queryByTestId('sidebar-recent-section')).not.toBeInTheDocument();
  });
});
