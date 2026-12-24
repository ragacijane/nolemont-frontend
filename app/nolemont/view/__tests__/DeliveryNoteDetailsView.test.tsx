import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { nolemontApi } from '@/app/nolemont/api';
import { makeTransfer } from '@/app/nolemont/testing/factories';
import DeliveryNoteDetailsView from '@/app/nolemont/view/DeliveryNoteDetailsView';

let mockCanEdit = true;
jest.mock('@/components/auth/usePermissions', () => ({
  usePermissions: () => ({ can: () => mockCanEdit }),
}));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn() },
}));
jest.mock('@/app/nolemont/api', () => ({
  nolemontApi: { deliveryNotes: { get: jest.fn(), update: jest.fn() } },
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const get = nolemontApi.deliveryNotes.get as jest.Mock;
const update = nolemontApi.deliveryNotes.update as jest.Mock;
const makeNote = (...ids: string[]) => ({
  id: 'note-1',
  number: '1/2026',
  issuedAt: '2026-12-15T09:30:00.000Z',
  issuePlace: 'Beograd',
  issuedBy: 'Petar',
  receivedBy: 'Jovan',
  note: '',
  fromLocation: { id: 'warehouse', name: 'Centralni magacin', address: '' },
  toLocation: { id: 'site-a', name: 'Bambi', address: '' },
  createdBy: 'Admin',
  transfers: ids.map(id => makeTransfer(id, { serialNumbers: [`SN-${id}`] })),
});
const removeButtons = () =>
  Array.from(
    document.body.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Izbaci sa otpremnice"]'
    )
  );
const settle = (action: () => void) =>
  act(async () => {
    action();
    await new Promise(resolve => setTimeout(resolve, 0));
  });

describe('DeliveryNoteDetailsView', () => {
  let root: Root;
  const render = () =>
    settle(() => root.render(<DeliveryNoteDetailsView noteId="note-1" />));

  beforeEach(() => {
    mockCanEdit = true;
    get.mockResolvedValue(makeNote('1', '2'));
    update.mockReset().mockResolvedValue(makeNote('2'));
    root = createRoot(document.body.appendChild(document.createElement('div')));
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
  });

  it('removes one item from its table row', async () => {
    await render();
    await settle(() => removeButtons()[0].click());
    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('SN-1');
    await settle(() =>
      Array.from(dialog?.querySelectorAll('button') ?? [])
        .find(item => item.textContent === 'Izbaci')
        ?.click()
    );

    expect(update).toHaveBeenCalledWith('note-1', { removeTransferIds: ['1'] });
    expect(document.body.querySelector('table')?.textContent).not.toContain(
      'SN-1'
    );
    // The last item has to stay.
    expect(removeButtons()).toHaveLength(0);
  });

  it('only links to the preview for a user who may not edit', async () => {
    mockCanEdit = false;
    await render();

    expect(removeButtons()).toHaveLength(0);
    expect(
      document.body.querySelector('a[href="/delivery-notes/note-1/preview"]')
    ).not.toBeNull();
    expect(document.body.textContent).not.toContain('Izmeni');
  });
});
