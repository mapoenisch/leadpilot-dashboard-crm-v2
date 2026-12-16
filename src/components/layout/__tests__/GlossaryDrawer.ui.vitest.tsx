import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GlossaryDrawer } from '../GlossaryDrawer';

describe('GlossaryDrawer (Auftrag 185)', () => {
  it('listet alle Glossarbegriffe alphabetisch mit Erklärung', () => {
    render(<GlossaryDrawer open onClose={vi.fn()} />);

    expect(screen.getByRole('dialog', { name: 'Glossar' })).toBeInTheDocument();
    const terms = screen.getAllByRole('term').map((element) => element.textContent);
    expect(terms).toEqual([...terms].sort((a, b) => (a ?? '').localeCompare(b ?? '', 'de')));
    expect(terms).toContain('ARR');
    expect(terms).toContain('ICP');
    expect(terms).toContain('MQL');
    expect(terms).toContain('SQL');
    expect(screen.getByText(/Ideal Customer Profile/)).toBeInTheDocument();
  });

  it('filtert über das Suchfeld und zeigt einen Leerzustand', () => {
    render(<GlossaryDrawer open onClose={vi.fn()} />);

    // Bewusst synchron über fireEvent: das Drawer setzt den Fokus per Timer,
    // userEvent-Tippen verliert unter CI-Last sonst einzelne Zeichen.
    const search = screen.getByRole('textbox', { name: 'Glossar durchsuchen' });
    fireEvent.change(search, { target: { value: 'MQL' } });
    expect(screen.getByRole('term')).toHaveTextContent('MQL');
    expect(screen.queryByRole('term', { name: 'ARR' })).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'xyz' } });
    expect(screen.getByTestId('glossary-empty')).toHaveTextContent('xyz');
    expect(screen.queryByRole('term')).not.toBeInTheDocument();
  });

  it('ist geschlossen nicht im DOM', () => {
    render(<GlossaryDrawer open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
