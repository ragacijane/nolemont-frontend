import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { nolemontApi } from '@/app/nolemont/api';
import CloseLocationDialog from '@/app/nolemont/components/CloseLocationDialog';
import {
  makeItem,
  makePiece,
  makeTransfer,
} from '@/app/nolemont/testing/factories';

jest.mock('@/app/nolemont/api', () => ({
  nolemontApi: {
    inventory: { listAll: jest.fn() },
    transfers: { list: jest.fn() },
    locations: { close: jest.fn() },
  },
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const listItems = nolemontApi.inventory.listAll as jest.Mock;
const listTransfers = nolemontApi.transfers.list as jest.Mock;
const closeLocation = nolemontApi.locations.close as jest.Mock;

const site = {
  id: 'site-a',
  code: 'A',
  name: 'Bambi',
  primaryContact: '',
  openedAt: '',
  address: '',
  closedAt: '',
};

describe('CloseLocationDialog', () => {
  let container: HTMLDivElement;
  let root: Root;
  const onClosed = jest.fn();

  const render = async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <CloseLocationDialog
          location={site}
          onClose={jest.fn()}
          onClosed={onClosed}
        />
      );
    });
  };
  const confirmButton = () =>
    Array.from(document.body.querySelectorAll('button')).find(
      item => item.textContent === 'Zatvori gradilište'
    ) as HTMLButtonElement;

  beforeEach(() => {
    onClosed.mockClear();
    closeLocation.mockReset().mockResolvedValue(site);
    listItems.mockReset().mockResolvedValue([]);
    listTransfers.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('lists what is missing and does not allow closing', async () => {
    listItems.mockResolvedValue([
      makeItem({
        allocations: [{ locationId: site.id, quantity: 1 }],
        serialNumbers: [
          makePiece('SN-1', { locationId: site.id }),
          makePiece('SN-2'),
        ],
      }),
    ]);
    listTransfers.mockResolvedValue([makeTransfer('1')]);
    await render();

    expect(listTransfers).toHaveBeenCalledWith({
      locationId: site.id,
      hasDeliveryNote: false,
    });
    expect(document.body.textContent).toContain('(SN: SN-1)');
    expect(document.body.textContent).toContain('Premeštaji bez otpremnice');
    expect(confirmButton().disabled).toBe(true);
  });

  it('closes a site where everything is settled', async () => {
    await render();
    await act(async () => confirmButton().click());

    expect(closeLocation).toHaveBeenCalledWith(site.id);
    expect(onClosed).toHaveBeenCalled();
  });

  it('shows the backend error when something changed meanwhile', async () => {
    closeLocation.mockRejectedValue(new Error('Gradilište još ima alate.'));
    await render();
    await act(async () => confirmButton().click());

    expect(document.body.textContent).toContain('Gradilište još ima alate.');
    expect(onClosed).not.toHaveBeenCalled();
  });
});
