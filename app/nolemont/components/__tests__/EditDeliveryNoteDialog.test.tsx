import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { nolemontApi } from '@/app/nolemont/api';
import EditDeliveryNoteDialog from '@/app/nolemont/components/EditDeliveryNoteDialog';
import { makeTransfer } from '@/app/nolemont/testing/factories';
import { DeliveryNote } from '@/app/nolemont/types';

jest.mock('@/app/nolemont/api', () => ({
  nolemontApi: {
    transfers: { list: jest.fn() },
    deliveryNotes: { update: jest.fn() },
  },
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const update = nolemontApi.deliveryNotes.update as jest.Mock;
const note: DeliveryNote = {
  id: 'note-1',
  number: '1/2026',
  issuedAt: '2026-12-15T09:30:25.000Z',
  issuePlace: 'Beograd',
  issuedBy: 'Petar',
  receivedBy: '',
  note: '',
  fromLocation: { id: 'warehouse', name: 'Centralni magacin', address: '' },
  toLocation: { id: 'site-a', name: 'Bambi', address: '' },
  createdBy: 'Admin',
  transfers: [makeTransfer('1'), makeTransfer('2')],
};

const buttons = (text: string) =>
  Array.from(document.body.querySelectorAll('button')).filter(
    item => item.textContent === text
  );
const click = (element: HTMLElement) =>
  act(async () => {
    element.click();
    await new Promise(resolve => setTimeout(resolve, 0));
  });

describe('EditDeliveryNoteDialog', () => {
  let root: Root;
  const onSaved = jest.fn();

  beforeEach(async () => {
    onSaved.mockClear();
    update.mockReset().mockResolvedValue(note);
    (nolemontApi.transfers.list as jest.Mock).mockResolvedValue([
      makeTransfer('3'),
      makeTransfer('other-route', {
        toLocation: { id: 'site-b', name: 'Rafinerija', address: '' },
      }),
    ]);
    root = createRoot(document.body.appendChild(document.createElement('div')));
    await act(async () => {
      root.render(
        <EditDeliveryNoteDialog
          note={note}
          onClose={jest.fn()}
          onSaved={onSaved}
        />
      );
      await new Promise(resolve => setTimeout(resolve, 0));
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
  });

  it('sends only the changed items and keeps the exact time', async () => {
    // Only the transfer with the same route can be added.
    expect(buttons('Dodaj')).toHaveLength(1);
    await click(buttons('Dodaj')[0]);
    await click(buttons('Izbaci')[0]);
    await click(buttons('Sačuvaj izmene')[0]);

    expect(update).toHaveBeenCalledWith(
      'note-1',
      expect.objectContaining({
        issuedAt: undefined,
        removeTransferIds: ['1'],
        addTransferIds: ['3'],
      })
    );
    expect(onSaved).toHaveBeenCalledWith(note);
  });

  it('does not allow a note without items', async () => {
    await click(buttons('Izbaci')[0]);
    await click(buttons('Izbaci')[0]);

    expect(buttons('Izbaci')).toHaveLength(0);
    expect(buttons('Sačuvaj izmene')[0].disabled).toBe(true);
  });

  it('shows why saving failed', async () => {
    update.mockRejectedValue(new Error('Gradilište je zatvoreno.'));
    await click(buttons('Izbaci')[0]);
    await click(buttons('Sačuvaj izmene')[0]);

    expect(document.body.textContent).toContain('Gradilište je zatvoreno.');
    expect(onSaved).not.toHaveBeenCalled();
  });
});
