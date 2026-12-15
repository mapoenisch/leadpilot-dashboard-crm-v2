import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthContext';
import { OrganizationProvider } from '@/auth/organizationContext';
import { CommandPalette } from '../CommandPalette';
import { Layout } from '../Layout';

function RouteDisplay() {
  const loc = useLocation();
  return <div data-testid="current-pathname">{loc.pathname}</div>;
}

describe('CommandPalette', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('rendert Dialog mit Verlauf, Schnellzugriffen und Aktionen und navigiert per Tastatur', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onToggleTheme = vi.fn();
    const onClose = vi.fn();

    render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        currentRouteId="s-exec"
        isAdmin={false}
        recentRouteIds={['s-leads', 's-admin-audit']}
        theme="dark"
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
      />,
    );

    const dialog = screen.getByTestId('command-palette-dialog');
    expect(dialog).toHaveAttribute('role', 'dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const input = screen.getByTestId('command-palette-input');
    expect(input).toHaveFocus();

    // Verlauf darf für Nicht-Admins keine Admin-Routen enthalten
    expect(screen.getByTestId('command-palette-option-recent:s-leads')).toBeInTheDocument();
    expect(
      screen.queryByTestId('command-palette-option-recent:s-admin-audit'),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('command-palette-option-route:kiosk')).toBeInTheDocument();
    expect(screen.getByTestId('command-palette-option-action:toggle-theme')).toBeInTheDocument();

    await user.type(input, 'Finanzen');
    expect(screen.getByTestId('command-palette-option-route:s-guv')).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'End' });
    fireEvent.keyDown(input, { key: 'Home' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onNavigate).toHaveBeenCalledWith('/finance/p-and-l');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ermöglicht Theme-Umschaltung, leeren Suchzustand und versteckt Admin-Routen für Nicht-Admins', async () => {
    const user = userEvent.setup();
    const onToggleTheme = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        currentRouteId="s-exec"
        isAdmin={false}
        recentRouteIds={[]}
        theme="dark"
        onToggleTheme={onToggleTheme}
        onNavigate={vi.fn()}
      />,
    );

    const input = screen.getByTestId('command-palette-input');
    await user.type(input, 'Mitgliederverwaltung');
    expect(screen.getByTestId('command-palette-empty')).toBeInTheDocument();

    await user.click(screen.getByTestId('command-palette-clear'));
    expect(input).toHaveValue('');

    await user.type(input, 'helles Design');
    await user.click(screen.getByTestId('command-palette-option-action:toggle-theme'));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        currentRouteId="s-exec"
        isAdmin={true}
        recentRouteIds={[]}
        theme="light"
        onToggleTheme={onToggleTheme}
        onNavigate={vi.fn()}
      />,
    );
    await user.clear(screen.getByTestId('command-palette-input'));
    await user.type(screen.getByTestId('command-palette-input'), 'Mitgliederverwaltung');
    expect(screen.getByTestId('command-palette-option-route:s-admin-members')).toBeInTheDocument();
  });

  it('öffnet und schließt per Header-Button / Cmd+K in Layout und gibt Fokus an Trigger zurück', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <OrganizationProvider>
          <MemoryRouter initialEntries={['/dashboard']}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<RouteDisplay />} />
                <Route path="/crm/deals" element={<RouteDisplay />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </OrganizationProvider>
      </AuthProvider>,
    );

    const trigger = screen.getByTestId('command-palette-trigger');
    await user.click(trigger);
    expect(screen.getByTestId('command-palette-dialog')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByTestId('command-palette-dialog'), { key: 'Escape' });
    expect(screen.queryByTestId('command-palette-dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Im Sidebar-Filterfeld darf Ctrl+K die Palette nicht ungewollt aufreißen
    const sidebarFilter = screen.getByTestId('sidebar-nav-filter');
    sidebarFilter.focus();
    fireEvent.keyDown(sidebarFilter, { key: 'k', ctrlKey: true });
    expect(screen.queryByTestId('command-palette-dialog')).not.toBeInTheDocument();

    // Außerhalb von Eingabefeldern öffnet Cmd/Ctrl+K und navigiert per Enter
    sidebarFilter.blur();
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(screen.getByTestId('command-palette-dialog')).toBeInTheDocument();

    const paletteInput = screen.getByTestId('command-palette-input');
    await user.type(paletteInput, 'Deals');
    fireEvent.keyDown(paletteInput, { key: 'ArrowDown' });
    fireEvent.keyDown(paletteInput, { key: 'ArrowUp' });
    fireEvent.keyDown(paletteInput, { key: 'Enter' });

    expect(screen.getByTestId('current-pathname')).toHaveTextContent('/crm/deals');
    expect(screen.queryByTestId('command-palette-dialog')).not.toBeInTheDocument();
  });

  it('Fokusfalle: Tab vom Schließen-Button springt ins Suchfeld, Shift+Tab vom Suchfeld zum Schließen-Button', () => {
    render(
      <CommandPalette
        isOpen={true}
        onClose={vi.fn()}
        currentRouteId="s-exec"
        isAdmin={false}
        recentRouteIds={[]}
        theme="dark"
        onToggleTheme={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    // Treffer sind per tabIndex=-1 aus der Tab-Reihenfolge – die Falle darf sie nicht als „letztes“ Element werten.
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    const input = screen.getByTestId('command-palette-input');
    const closeButton = screen.getByTestId('command-palette-close');

    closeButton.focus();
    fireEvent.keyDown(closeButton, { key: 'Tab' });
    expect(input).toHaveFocus();

    fireEvent.keyDown(input, { key: 'Tab', shiftKey: true });
    expect(closeButton).toHaveFocus();
  });
});
