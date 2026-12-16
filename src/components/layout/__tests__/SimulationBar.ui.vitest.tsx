import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SimulationBar } from '../SimulationBar';
import { simulationService } from '@/simulation/simulationService';

const renderBar = () =>
  render(
    <MemoryRouter>
      <SimulationBar />
    </MemoryRouter>,
  );

describe('SimulationBar', () => {
  it('renders region, status chip, speed options and metrics', () => {
    renderBar();

    expect(screen.getByRole('region', { name: 'Simulation Command Strip' })).toBeInTheDocument();
    expect(screen.getByText('SIMULATION PAUSIERT')).toBeInTheDocument();
    expect(
      screen.getByRole('radiogroup', { name: 'Simulationsgeschwindigkeit' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Tick #/i)).toBeInTheDocument();
    expect(screen.getByText('ARR', { selector: 'abbr' })).toHaveAttribute(
      'title',
      expect.stringContaining('Annual Recurring Revenue'),
    );
  });

  // Kennzahlen der Leiste stammen aus der Live-Simulation, nicht aus einem
  // Szenario-Run — die Beschriftung muss das unterscheiden.
  it('kennzeichnet die Kennzahlen als Live-Simulation, getrennt von Runs', () => {
    renderBar();

    const metrics = screen.getByRole('group', { name: 'Kennzahlen der Live-Simulation' });
    expect(metrics).toHaveTextContent('Live-Simulation');
    expect(metrics).toHaveAttribute(
      'title',
      expect.stringContaining('unabhängig von Szenario-Runs'),
    );
  });

  it('toggles simulation run state when button is clicked', async () => {
    const user = userEvent.setup();
    const startSpy = vi.spyOn(simulationService, 'start').mockImplementation(() => {});
    const pauseSpy = vi.spyOn(simulationService, 'pause').mockImplementation(() => {});

    renderBar();

    const toggleBtn = screen.getByRole('button', { name: /Starten|Pausieren/i });
    await user.click(toggleBtn);

    expect(startSpy.mock.calls.length + pauseSpy.mock.calls.length).toBeGreaterThanOrEqual(1);

    startSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it('selects simulation speed on speed radio button click', async () => {
    const user = userEvent.setup();
    const speedSpy = vi.spyOn(simulationService, 'setSpeed').mockImplementation(() => {});

    renderBar();

    const speed5x = screen.getByRole('radio', { name: '5x' });
    await user.click(speed5x);

    expect(speedSpy).toHaveBeenCalledWith(5);
    speedSpy.mockRestore();
  });

  // Auftrag 185 (Welle 6): Demo-Pfad „Lead → Kennzahl“ ist verlinkt.
  it('verlinkt die Live-Kennzahlen auf ihre Fachseiten', () => {
    renderBar();

    expect(screen.getByRole('link', { name: /Leads:/ })).toHaveAttribute('href', '/crm/leads');
    expect(screen.getByRole('link', { name: /Won:/ })).toHaveAttribute('href', '/crm/deals');
    expect(screen.getByTitle('Zur KPI-Detailanalyse der Live-Simulation')).toHaveAttribute(
      'href',
      '/crm/live-simulation',
    );
  });
});
