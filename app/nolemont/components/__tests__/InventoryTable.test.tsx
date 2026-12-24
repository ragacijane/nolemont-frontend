import { useState } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import InventoryTable from '@/app/nolemont/components/InventoryTable';
import { makeItem, makePiece } from '@/app/nolemont/testing/factories';
import { InventoryLocation } from '@/app/nolemont/types';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const allocations = [
  { locationId: 'loc-a', quantity: 5 },
  { locationId: 'loc-b', quantity: 5 },
];

const locations: InventoryLocation[] = [
  {
    id: 'loc-a',
    code: 'A',
    name: 'Magacin A',
    primaryContact: '',
    openedAt: '',
    address: '',
    closedAt: '',
  },
  {
    id: 'loc-b',
    code: 'B',
    name: 'Magacin B',
    primaryContact: '',
    openedAt: '',
    address: '',
    closedAt: '',
  },
];
const rows = [
  makeItem({
    id: 'NM-1',
    description: 'Opis prve bušilice.',
    serialTracked: false,
    allocations,
  }),
  makeItem({
    id: 'NM-2',
    code: 'AL-0002',
    name: 'Ugaona brusilica',
    modelNumber: '',
    allocations: [{ locationId: 'loc-a', quantity: 2 }],
    serialNumbers: [
      makePiece('SN-1', { locationId: 'loc-a' }),
      makePiece('SN-2', { locationId: 'loc-a', status: 'MAINTENANCE' }),
    ],
  }),
];

const handlers = {
  onView: jest.fn(),
  onEdit: jest.fn(),
  onMove: jest.fn(),
  onDelete: jest.fn(),
};

function Harness() {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <InventoryTable
      rows={rows}
      categories={[]}
      locations={locations}
      config={{ groups: [], types: [], impactTypes: [], powerSources: [] }}
      totalCount={rows.length}
      page={0}
      rowsPerPage={10}
      expandedArticleId={expanded}
      onToggleExpand={id =>
        setExpanded(current => (current === id ? null : id))
      }
      onPageChange={jest.fn()}
      onRowsPerPageChange={jest.fn()}
      onItemChanged={jest.fn()}
      {...handlers}
    />
  );
}

describe('InventoryTable', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    // Wide view: all columns are visible.
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: true,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    Object.values(handlers).forEach(handler => handler.mockClear());
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<Harness />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const dataRows = () =>
    Array.from(
      container.querySelectorAll<HTMLElement>('tbody tr[aria-expanded]')
    );
  const click = (element: Element | null) =>
    act(() => {
      element?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

  it('renders the compact columns with an empty actions header', () => {
    const headers = Array.from(container.querySelectorAll('thead th')).map(
      cell => cell.textContent
    );
    expect(headers).toEqual([
      '',
      'Šifra',
      'Alat',
      'Brend',
      'Model',
      'Tip',
      'Količina',
      'Status',
      '',
    ]);
    expect(container.textContent).not.toContain('Akcije');
    // The quantity is only the total; locations are not in the main row.
    expect(dataRows()[0].textContent).toContain('10');
    expect(dataRows()[0].textContent).toContain('U upotrebi: 10');
    expect(dataRows()[1].textContent).toContain('U upotrebi: 1');
    expect(dataRows()[1].textContent).toContain('Na servisu: 1');
    expect(dataRows()[0].textContent).not.toContain('Magacin A');
  });

  it('renders four icon-only actions in Preview, Edit, Transfer, Delete order', () => {
    const labels = Array.from(dataRows()[0].querySelectorAll('button')).map(
      button => button.getAttribute('aria-label')
    );
    expect(labels).toEqual(['Pregledaj', 'Izmeni', 'Premesti', 'Obriši']);
    expect(dataRows()[0].querySelector('button')?.textContent).toBe('');
  });

  it('opens and closes a single expanded row', () => {
    click(dataRows()[0]);
    expect(dataRows()[0].getAttribute('aria-expanded')).toBe('true');
    expect(container.textContent).toContain('Opis prve bušilice.');
    expect(container.textContent).toContain('Magacin A');
    expect(container.textContent).toContain('Ukupno');

    click(dataRows()[1]);
    expect(dataRows()[0].getAttribute('aria-expanded')).toBe('false');
    expect(dataRows()[1].getAttribute('aria-expanded')).toBe('true');
    expect(container.textContent).not.toContain('Opis prve bušilice.');
    expect(container.textContent).toContain('Nema unetog opisa.');
    expect(container.textContent).toContain('SN: SN-1');
    expect(container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(
      1
    );

    click(dataRows()[1]);
    expect(dataRows()[1].getAttribute('aria-expanded')).toBe('false');
  });

  it('does not toggle the row when an action is clicked', () => {
    const buttons = dataRows()[0].querySelectorAll('button');
    buttons.forEach(button => click(button));

    expect(dataRows()[0].getAttribute('aria-expanded')).toBe('false');
    expect(handlers.onView).toHaveBeenCalledWith('NM-1');
    expect(handlers.onEdit).toHaveBeenCalledWith('NM-1');
    expect(handlers.onMove).toHaveBeenCalledWith('NM-1');
    expect(handlers.onDelete).toHaveBeenCalledWith(rows[0]);
  });

  it('toggles from the keyboard only when the row itself has focus', () => {
    const row = dataRows()[0];
    act(() => {
      row.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
      );
    });
    expect(row.getAttribute('aria-expanded')).toBe('true');

    act(() => {
      row
        .querySelector('button')
        ?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
        );
    });
    expect(row.getAttribute('aria-expanded')).toBe('true');
  });
});
