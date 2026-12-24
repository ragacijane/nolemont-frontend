import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { nolemontApi } from '@/app/nolemont/api';
import { makeTransfer } from '@/app/nolemont/testing/factories';
import TransfersView from '@/app/nolemont/view/TransfersView';

const mockPush = jest.fn();
let mockPermissions = ['PERM_TRANSFER_ALL'];
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/components/auth/CurrentUserProvider', () => ({
  useCurrentUser: () => ({
    currentUser: {
      name: 'Petar Petrović',
      role: { permissions: mockPermissions },
    },
  }),
}));
jest.mock('@/app/nolemont/api', () => ({
  nolemontApi: {
    inventory: { listAll: jest.fn().mockResolvedValue([]) },
    locations: {
      list: jest
        .fn()
        .mockResolvedValue([
          { id: 'site-a', name: 'Bambi', primaryContact: 'Šef Bambi' },
        ]),
    },
    transfers: { list: jest.fn(), discard: jest.fn() },
    deliveryNotes: { create: jest.fn(), list: jest.fn(), update: jest.fn() },
  },
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const listTransfers = nolemontApi.transfers.list as jest.Mock;
const discardTransfer = nolemontApi.transfers.discard as jest.Mock;
const createNote = nolemontApi.deliveryNotes.create as jest.Mock;

const flush = () =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
const click = async (element?: Element | null) => {
  expect(element).toBeTruthy();
  await act(async () => {
    (element as HTMLElement).click();
  });
  await flush();
};
const button = (scope: ParentNode, text: string) =>
  Array.from(scope.querySelectorAll('button')).find(item =>
    item.textContent?.startsWith(text)
  );

describe('TransfersView', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    mockPush.mockClear();
    listTransfers.mockReset().mockResolvedValue([
      makeTransfer('1', { serialNumbers: ['SN-1'] }),
      makeTransfer('2'),
      makeTransfer('3', {
        toLocation: { id: 'site-b', name: 'Rafinerija', address: '' },
      }),
    ]);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<TransfersView />));
    await flush();
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const openDialog = async () => {
    await click(
      container.querySelector('input[aria-label="Izaberi sve bez otpremnice"]')
    );
    await click(button(container, 'Kreiraj otpremnicu (3)'));
    return document.body.querySelector('[role="dialog"]') as HTMLElement;
  };

  it('shows transfers without a delivery note by default', () => {
    expect(listTransfers).toHaveBeenCalledWith(
      expect.objectContaining({ hasDeliveryNote: false })
    );
    expect(container.textContent).toContain('SN-1');
    expect(button(container, 'Kreiraj otpremnicu')?.disabled).toBe(true);
  });

  it('creates a note for the site with the most transfers', async () => {
    createNote.mockReset().mockResolvedValue({
      id: 'note-1',
      number: '1/2026',
      transfers: [makeTransfer('1'), makeTransfer('2')],
    });
    const dialog = await openDialog();
    // The user sees what stays without a delivery note.
    expect(dialog.textContent).toContain('Ostaju bez otpremnice');
    expect(dialog.textContent).toContain('Centralni magacin → Rafinerija (1)');
    listTransfers.mockResolvedValue([makeTransfer('3')]);
    await click(button(dialog, 'Kreiraj'));

    expect(createNote).toHaveBeenCalledTimes(1);
    expect(createNote.mock.calls[0][0]).toMatchObject({
      transferIds: ['1', '2'],
      issuePlace: 'Beograd',
      issuedBy: 'Petar Petrović',
      receivedBy: 'Šef Bambi',
    });
    // The other site stays selected for the next note.
    expect(mockPush).not.toHaveBeenCalled();
    expect(button(container, 'Kreiraj otpremnicu (1)')).toBeDefined();
  });

  it('opens the note when nothing else is selected', async () => {
    createNote.mockReset().mockResolvedValue({
      id: 'note-1',
      number: '1/2026',
      transfers: [makeTransfer('1')],
    });
    await click(container.querySelector('tbody input[type="checkbox"]'));
    await click(button(container, 'Kreiraj otpremnicu (1)'));
    await click(
      button(document.body.querySelector('[role="dialog"]')!, 'Kreiraj')
    );

    expect(mockPush).toHaveBeenCalledWith('/delivery-notes/note-1');
  });

  it('keeps the dialog open when the note is not created', async () => {
    createNote
      .mockReset()
      .mockRejectedValueOnce(new Error('Greška na serveru.'));
    const dialog = await openDialog();
    await click(button(dialog, 'Kreiraj'));

    expect(mockPush).not.toHaveBeenCalled();
    expect(dialog.textContent).toContain('Greška na serveru.');
  });

  it('adds transfers only to a note with the same route', async () => {
    const warehouse = { id: 'warehouse', name: 'Centralni magacin' };
    const note = (id: string, number: string, siteId: string) => ({
      id,
      number,
      issuedAt: '2026-12-15T09:30:00.000Z',
      receivedBy: '',
      fromLocation: warehouse,
      toLocation: { id: siteId, name: siteId },
      transfers: [],
    });
    (nolemontApi.deliveryNotes.list as jest.Mock).mockResolvedValue([
      note('note-9', '9/2026', 'site-b'),
      note('note-8', '8/2026', 'site-a'),
    ]);
    const update = nolemontApi.deliveryNotes.update as jest.Mock;
    update.mockResolvedValue({
      ...note('note-8', '8/2026', 'site-a'),
      transfers: [makeTransfer('1'), makeTransfer('2')],
    });
    await click(
      container.querySelector('input[aria-label="Izaberi sve bez otpremnice"]')
    );
    await click(button(container, 'Dodaj u postojeću otpremnicu'));
    const dialog = document.body.querySelector(
      '[role="dialog"]'
    ) as HTMLElement;
    expect(dialog.textContent).toContain('8/2026');
    await click(button(dialog, 'Dodaj'));

    expect(update).toHaveBeenCalledWith('note-8', {
      addTransferIds: ['1', '2'],
    });
  });

  it('discards a transfer after a confirmation', async () => {
    discardTransfer.mockReset().mockResolvedValue(undefined);
    await click(
      container.querySelector('button[aria-label="Odbaci premeštaj"]')
    );
    expect(discardTransfer).not.toHaveBeenCalled();

    const dialog = document.body.querySelector(
      '[role="dialog"]'
    ) as HTMLElement;
    expect(dialog.textContent).toContain('SN-1');
    listTransfers.mockClear();
    await click(button(dialog, 'Odbaci'));

    expect(discardTransfer).toHaveBeenCalledWith('1');
    expect(listTransfers).toHaveBeenCalled();
  });

  it('does not discard a transfer that has a delivery note', async () => {
    listTransfers.mockResolvedValue([
      makeTransfer('1', { deliveryNote: { id: 'note-1', number: '1/2026' } }),
    ]);
    await act(async () => root.render(<TransfersView key="with-note" />));
    await flush();

    const action = container.querySelector(
      'button[aria-label^="Premeštaj je na otpremnici 1/2026"]'
    ) as HTMLButtonElement;
    expect(action.disabled).toBe(true);
  });

  it('offers no actions to a user who may only read transfers', async () => {
    mockPermissions = ['PERM_TRANSFER_READ'];
    await act(async () => root.render(<TransfersView key="read-only" />));
    await flush();
    mockPermissions = ['PERM_TRANSFER_ALL'];

    expect(container.textContent).toContain('SN-1');
    expect(button(container, 'Kreiraj otpremnicu')).toBeUndefined();
    expect(button(container, 'Novo premeštanje')).toBeUndefined();
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
    expect(
      container.querySelector('button[aria-label="Odbaci premeštaj"]')
    ).toBeNull();
  });
});
