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
    locations: { list: jest.fn().mockResolvedValue([]) },
    transfers: { list: jest.fn(), discard: jest.fn() },
    deliveryNotes: { create: jest.fn() },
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
    createNote
      .mockReset()
      .mockResolvedValueOnce({ id: 'note-1', number: '1/2026' })
      .mockResolvedValueOnce({ id: 'note-2', number: '2/2026' });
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

  it('creates one delivery note per route from all selected transfers', async () => {
    const dialog = await openDialog();
    await click(button(dialog, 'Kreiraj'));

    expect(createNote).toHaveBeenCalledTimes(2);
    expect(createNote.mock.calls[0][0]).toMatchObject({
      transferIds: ['1', '2'],
      issuePlace: 'Beograd',
      issuedBy: 'Petar Petrović',
    });
    expect(createNote.mock.calls[1][0].transferIds).toEqual(['3']);
    expect(mockPush).toHaveBeenCalledWith('/delivery-notes');
  });

  it('keeps the remaining transfers when a later note fails', async () => {
    createNote
      .mockReset()
      .mockResolvedValueOnce({ id: 'note-1', number: '1/2026' })
      .mockRejectedValueOnce(new Error('Greška na serveru.'));
    const dialog = await openDialog();
    listTransfers.mockResolvedValue([makeTransfer('3')]);
    await click(button(dialog, 'Kreiraj'));

    expect(mockPush).not.toHaveBeenCalled();
    expect(dialog.textContent).toContain('Greška na serveru.');
    expect(button(container, 'Kreiraj otpremnicu (1)')).toBeDefined();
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
