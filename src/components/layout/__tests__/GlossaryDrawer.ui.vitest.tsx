import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('filtert über das Suchfeld und zeigt einen Leerzustand', async () => {
    const user = userEvent.setup();
    render(<GlossaryDrawer open onClose={vi.fn()} />);

    const search = screen.getByRole('textbox', { name: 'Glossar durchsuchen' });
    await user.type(search, 'MQL');
    expect(screen.getByRole('term')).toHaveTextContent('MQL');
    expect(screen.queryByRole('term', { name: 'ARR' })).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'xyz');
    expect(screen.getByTestId('glossary-empty')).toHaveTextContent('xyz');
    expect(screen.queryByRole('term')).not.toBeInTheDocument();
  });

  it('ist geschlossen nicht im DOM', () => {
    render(<GlossaryDrawer open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
