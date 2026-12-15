import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Table, Column } from '../Table';

interface TestRow {
  id: string;
  name: string;
  amount: number;
}

describe('Table', () => {
  const columns: Column<TestRow>[] = [
    { key: 'name', label: 'Name' },
    {
      key: 'amount',
      label: 'Betrag',
      render: (row) => `${row.amount} €`,
    },
  ];

  const rows: TestRow[] = [
    { id: '1', name: 'Kunde A', amount: 500 },
    { id: '2', name: 'Kunde B', amount: 1200 },
  ];

  it('renders columns and row data with custom renderer', () => {
    render(<Table columns={columns} rows={rows} />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Betrag')).toBeInTheDocument();
    expect(screen.getByText('Kunde A')).toBeInTheDocument();
    expect(screen.getByText('500 €')).toBeInTheDocument();
    expect(screen.getByText('Kunde B')).toBeInTheDocument();
    expect(screen.getByText('1200 €')).toBeInTheDocument();
  });

  it('renders emptyText when rows array is empty', () => {
    render(<Table columns={columns} rows={[]} emptyText="Keine Daten vorhanden" />);
    expect(screen.getByText('Keine Daten vorhanden')).toBeInTheDocument();
  });

  it('uses CSS hover class on rows and custom minWidth without inline style mutation', () => {
    const { container } = render(<Table columns={columns} rows={rows} minWidth="650px" />);
    const tr = container.querySelectorAll('tbody tr')[0];
    expect(tr).toBeDefined();
    expect(tr).toHaveClass('hover:bg-[rgba(255,255,255,0.02)]');
    if (tr) {
      fireEvent.mouseEnter(tr);
      expect(tr.getAttribute('style')).toBeNull();
    }
  });

  it('sortiert kontrolliert über aria-sort und meldet asc → desc → aufheben', () => {
    const onSortChange = vi.fn();
    const sortColumns: Column<TestRow>[] = [
      { key: 'name', label: 'Name', sortable: true },
      { key: 'amount', label: 'Betrag' },
    ];
    const { rerender } = render(
      <Table columns={sortColumns} rows={rows} onSortChange={onSortChange} sort={null} />,
    );

    const header = screen.getByRole('columnheader', { name: /Name/ });
    expect(header).toHaveAttribute('aria-sort', 'none');
    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'name', direction: 'asc' });

    rerender(
      <Table
        columns={sortColumns}
        rows={rows}
        onSortChange={onSortChange}
        sort={{ key: 'name', direction: 'asc' }}
      />,
    );
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'name', direction: 'desc' });

    rerender(
      <Table
        columns={sortColumns}
        rows={rows}
        onSortChange={onSortChange}
        sort={{ key: 'name', direction: 'desc' }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenLastCalledWith(null);
  });

  it('zeigt Zeilen-Aktionen, Ergebniszähler und Pagination', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowActions={(row) => <button type="button">Bearbeiten {row.name}</button>}
        resultCount={2}
        totalCount={5}
        pagination={<nav aria-label="Pagination">Seite 1</nav>}
      />,
    );

    expect(screen.getByRole('columnheader', { name: 'Aktionen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bearbeiten Kunde A' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 von 5 Einträgen');
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });
});
