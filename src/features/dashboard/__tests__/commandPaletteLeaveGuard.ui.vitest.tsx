// Navigationsschutz des Dashboard-Editors gilt auch für die globale Command
// Palette (Codex-Review PR #254): Mausklick und Enter laufen über denselben
// `data-leave-guard`-Pfad von `useInAppLinkGuard`.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useInAppLinkGuard } from '../hooks/useInAppLinkGuard';

function GuardedPalette(props: {
  onNavigate: (path: string) => void;
  onGuard: (proceed: () => void) => void;
}) {
  useInAppLinkGuard(
    true,
    () => undefined,
    (proceed) => props.onGuard(proceed),
  );
  return (
    <CommandPalette
      isOpen={true}
      onClose={vi.fn()}
      currentRouteId="s-exec"
      isAdmin={false}
      recentRouteIds={[]}
      theme="dark"
      onToggleTheme={vi.fn()}
      onNavigate={props.onNavigate}
    />
  );
}

describe('CommandPalette + useInAppLinkGuard', () => {
  it('leitet Mausklick und Enter durch den Schutz und navigiert erst nach Bestätigung', () => {
    const onNavigate = vi.fn();
    const onGuard = vi.fn();
    render(<GuardedPalette onNavigate={onNavigate} onGuard={onGuard} />);

    fireEvent.click(screen.getAllByRole('option')[0]!);
    expect(onGuard).toHaveBeenCalledTimes(1);
    expect(onNavigate).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByTestId('command-palette-input'), { key: 'Enter' });
    expect(onGuard).toHaveBeenCalledTimes(2);
    expect(onNavigate).not.toHaveBeenCalled();

    const proceed = onGuard.mock.calls[0]![0] as () => void;
    act(() => proceed());
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('fragt nicht, wenn das Ziel bereits die aktuelle Route ist', () => {
    window.history.pushState({}, '', '/crm/leads');
    try {
      const onNavigate = vi.fn();
      const onGuard = vi.fn();
      render(<GuardedPalette onNavigate={onNavigate} onGuard={onGuard} />);

      const option = screen.getByTestId('command-palette-option-quick:s-leads');
      expect(option).not.toHaveAttribute('data-leave-guard');
      fireEvent.click(option);
      expect(onGuard).not.toHaveBeenCalled();
      expect(onNavigate).toHaveBeenCalledWith('/crm/leads');
    } finally {
      window.history.pushState({}, '', '/');
    }
  });
});
