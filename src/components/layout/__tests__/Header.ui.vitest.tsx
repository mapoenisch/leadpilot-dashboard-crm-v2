import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '../Header';

describe('Header', () => {
  it('renders current view title and category label', () => {
    render(<Header currentViewTitle="Executive Dashboard" categoryLabel="Übersicht" />);
    expect(screen.getByTestId('header-view-title')).toHaveTextContent('Executive Dashboard');
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByText('Übersicht /')).toBeInTheDocument();
    expect(screen.queryByTestId('logout-button')).not.toBeInTheDocument();
  });

  it('zeigt Profil und sichtbaren Abmelden-Button und ruft onLogout', async () => {
    const user = userEvent.setup();
    const handleLogout = vi.fn();
    render(
      <Header
        currentViewTitle="Dashboard"
        userEmail="anna@example.com"
        userRoleLabel="Manager"
        onLogout={handleLogout}
      />,
    );
    expect(screen.getByTestId('header-user-name')).toHaveTextContent('Anna');
    expect(screen.getByTestId('header-user-initials')).toHaveTextContent('AN');
    expect(screen.getByTestId('header-user-identity')).toHaveAttribute(
      'title',
      'anna@example.com · Manager',
    );
    expect(screen.getByText('Manager')).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: 'Abmelden' });
    expect(btn).toHaveAttribute('data-leave-guard');
    expect(btn.className).not.toContain('opacity-0');
    await user.click(btn);
    expect(handleLogout).toHaveBeenCalledTimes(1);
  });

  it('formatiert zusammengesetzte E-Mails sowie explizite Namen mit zweistelligen Initialen und löst Schnellsuche aus', async () => {
    const user = userEvent.setup();
    const onOpenCommandPalette = vi.fn();

    const { rerender } = render(
      <Header
        currentViewTitle="Dashboard"
        userEmail="marc.poenisch@leadpilot.de"
        userRoleLabel="Administrator"
        onOpenCommandPalette={onOpenCommandPalette}
      />,
    );

    expect(screen.getByTestId('header-user-name')).toHaveTextContent('Marc Poenisch');
    expect(screen.getByTestId('header-user-initials')).toHaveTextContent('MP');

    await user.click(screen.getByTestId('command-palette-trigger'));
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);

    rerender(
      <Header
        currentViewTitle="Dashboard"
        userEmail="a.weber@leadpilot.de"
        userDisplayName="Anna Weber"
        userRoleLabel="Manager"
      />,
    );
    expect(screen.getByTestId('header-user-name')).toHaveTextContent('Anna Weber');
    expect(screen.getByTestId('header-user-initials')).toHaveTextContent('AW');
  });

  it('renders mobile menu trigger when isMobile is true and calls onToggleMobileMenu', async () => {
    const user = userEvent.setup();
    const handleToggle = vi.fn();
    render(
      <Header
        currentViewTitle="Dashboard"
        isMobile={true}
        isMobileMenuOpen={false}
        onToggleMobileMenu={handleToggle}
      />,
    );

    const menuBtn = screen.getByRole('button', { name: 'Hauptmenü umschalten' });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuBtn);
    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  // Auftrag 185 (Welle 6): zentrales Glossar im Header.
  it('öffnet das Glossar über den Header-Button', async () => {
    const user = userEvent.setup();
    const onOpenGlossary = vi.fn();
    render(<Header currentViewTitle="Dashboard" onOpenGlossary={onOpenGlossary} />);

    const trigger = screen.getByRole('button', { name: 'Glossar öffnen' });
    expect(trigger).toHaveAttribute('title', expect.stringContaining('Glossar'));
    await user.click(trigger);
    expect(onOpenGlossary).toHaveBeenCalledTimes(1);
  });

  it('rendert keinen Glossar-Button ohne Handler', () => {
    render(<Header currentViewTitle="Dashboard" />);
    expect(screen.queryByTestId('glossary-trigger')).not.toBeInTheDocument();
  });

  it('renders theme toggle and calls onToggleTheme', async () => {
    const user = userEvent.setup();
    const handleToggleTheme = vi.fn();
    const { rerender } = render(
      <Header currentViewTitle="Dashboard" theme="dark" onToggleTheme={handleToggleTheme} />,
    );

    const themeBtn = screen.getByRole('button', { name: 'Zum hellen Design wechseln' });
    expect(themeBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(themeBtn);
    expect(handleToggleTheme).toHaveBeenCalledTimes(1);

    rerender(
      <Header currentViewTitle="Dashboard" theme="light" onToggleTheme={handleToggleTheme} />,
    );
    expect(screen.getByRole('button', { name: 'Zum dunklen Design wechseln' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
