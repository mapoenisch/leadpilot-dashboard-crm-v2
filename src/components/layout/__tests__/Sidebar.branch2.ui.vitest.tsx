import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { crmKeys } from '@/services/query/queryKeys';
import { Sidebar } from '../Sidebar';
import { version as appVersion } from '../../../../package.json';

let mockOrgSession: { organizationId: string; role: 'admin' | 'manager' | 'viewer' } | null = null;

vi.mock('@/auth/organizationContext', () => ({
  useOrganization: () => ({ session: mockOrgSession, isLoading: false }),
}));

function renderDesktop(path = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar isMobile={false} />
    </MemoryRouter>,
  );
}

describe('Sidebar (branch2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockOrgSession = null;
  });

  it('mobil geschlossen rendert nichts', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile isMobileDrawerOpen={false} />
      </MemoryRouter>,
    );
    expect(container.innerHTML).toBe('');
  });

  it('mobiler Drawer: Dialog mit Schließen per X, Backdrop und Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar isMobile isMobileDrawerOpen onCloseMobileDrawer={onClose} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('dialog', { name: 'Hauptnavigation' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Menü schließen' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Menü schließen (Hintergrund)' }));
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('mobiler Nav-Klick ruft Close-Handler (bereits abgedeckt: Desktop ruft ihn nicht)', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <MemoryRouter initialEntries={['/crm/leads']}>
        <Sidebar isMobile isMobileDrawerOpen onCloseMobileDrawer={onClose} />
      </MemoryRouter>,
    );
    await user.click(screen.getByTestId('nav-item-s-leads'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Logo-Fehler blendet Bild aus, Footer zeigt Version', () => {
    renderDesktop();
    const logo = screen.getByAltText('LeadPilot Logo');
    fireEvent.error(logo);
    expect(logo).toHaveStyle({ display: 'none' });
    expect(screen.getByText('LeadPilot GmbH © 2026')).toBeInTheDocument();
    expect(screen.getByText(`LeadPilot v${appVersion}`)).toBeInTheDocument();
  });

  it('Leads-Nav blendet Badge ohne echte Daten aus, aktive Kategorie in Primärfarbe', () => {
    renderDesktop('/crm/leads');
    const leads = screen.getByTestId('nav-item-s-leads');
    expect(leads.textContent).toBe('Leads & Kontakte');
    expect(screen.getByRole('button', { name: /^CRM/ })).toHaveClass('text-primary');
  });

  it('Leads-Nav zeigt reale Kontaktanzahl aus Query-Cache (>0) und blendet bei 0 aus', () => {
    mockOrgSession = { organizationId: 'org-1', role: 'manager' };
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const key = crmKeys.list('contacts', {
      organizationId: 'org-1',
      page: 1,
      pageSize: 1,
      summaryCount: true,
    });
    queryClient.setQueryData(key, {
      items: [],
      total: 27,
      page: 1,
      pageSize: 1,
      resource: 'contacts',
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/crm/leads']}>
          <Sidebar isMobile={false} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('nav-item-s-leads').textContent).toContain('27');

    act(() => {
      queryClient.setQueryData(key, {
        items: [],
        total: 0,
        page: 1,
        pageSize: 1,
        resource: 'contacts',
      });
    });

    expect(screen.getByTestId('nav-item-s-leads').textContent).toBe('Leads & Kontakte');
  });

  it('Leads-Nav bevorzugt den frischsten ungefilterten Kontaktstand statt des älteren Summary-Werts', () => {
    mockOrgSession = { organizationId: 'org-1', role: 'manager' };
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    queryClient.setQueryData(
      crmKeys.list('contacts', {
        organizationId: 'org-1',
        page: 1,
        pageSize: 1,
        summaryCount: true,
      }),
      { items: [], total: 27, page: 1, pageSize: 1, resource: 'contacts' },
      { updatedAt: 1_000 },
    );
    queryClient.setQueryData(
      crmKeys.list('contacts', { resource: 'contacts', page: 1, pageSize: 20 }),
      { items: [], total: 42, page: 1, pageSize: 20, resource: 'contacts' },
      { updatedAt: 2_000 },
    );

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/crm/leads']}>
          <Sidebar isMobile={false} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('nav-item-s-leads').textContent).toContain('42');
  });

  it('Leads-Nav ignoriert gefilterte Kontaktlisten für den Gesamt-Badge', () => {
    mockOrgSession = { organizationId: 'org-1', role: 'manager' };
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    queryClient.setQueryData(
      crmKeys.list('contacts', {
        organizationId: 'org-1',
        page: 1,
        pageSize: 1,
        summaryCount: true,
      }),
      { items: [], total: 27, page: 1, pageSize: 1, resource: 'contacts' },
      { updatedAt: 1_000 },
    );
    queryClient.setQueryData(
      crmKeys.list('contacts', { resource: 'contacts', page: 1, pageSize: 20, q: 'acme' }),
      { items: [], total: 5, page: 1, pageSize: 20, resource: 'contacts' },
      { updatedAt: 3_000 },
    );

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/crm/leads']}>
          <Sidebar isMobile={false} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('nav-item-s-leads').textContent).toContain('27');
  });

  it('Kategorie-Pfeil wechselt Auf/Zu, nicht-aktive Kategorie gedimmt', async () => {
    const user = userEvent.setup();
    renderDesktop();
    const finanzen = screen.getByRole('button', { name: /Finanzen/ });
    expect(finanzen.textContent).toContain('▼');
    expect(finanzen).not.toHaveClass('text-primary');
    await user.click(finanzen);
    expect(finanzen.textContent).toContain('▲');
  });

  it('unbekannte Route fällt auf Dashboard zurück ohne Crash', () => {
    renderDesktop('/route-gibt-es-nicht-xyz');
    expect(screen.getByText('LeadPilot GmbH © 2026')).toBeInTheDocument();
  });
});
