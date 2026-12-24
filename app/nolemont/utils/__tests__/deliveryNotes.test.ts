import { makeItem, makeTransfer } from '@/app/nolemont/testing/factories';
import {
  getDeliveryNoteRows,
  getDocumentRows,
  getMainRoute,
  getTotalQuantity,
  groupTransfersByRoute,
} from '@/app/nolemont/utils/deliveryNotes';

const otherSite = { id: 'site-b', name: 'Rafinerija', address: '' };

describe('groupTransfersByRoute', () => {
  it('puts transfers with the same source and destination together', () => {
    const routes = groupTransfersByRoute([
      makeTransfer('1'),
      makeTransfer('2', { toLocation: otherSite }),
      makeTransfer('3'),
    ]);
    expect(
      routes.map(route => route.transfers.map(transfer => transfer.id))
    ).toEqual([['1', '3'], ['2']]);
  });
});

describe('getMainRoute', () => {
  const toOther = (id: string) => makeTransfer(id, { toLocation: otherSite });
  const mainSite = (transfers: ReturnType<typeof makeTransfer>[]) =>
    getMainRoute(groupTransfersByRoute(transfers))?.toLocation.id;

  it('prefers the most transfers, then the first one', () => {
    expect(mainSite([makeTransfer('1'), toOther('2'), toOther('3')])).toBe(
      'site-b'
    );
    expect(mainSite([toOther('1'), makeTransfer('2')])).toBe('site-b');
    expect(mainSite([])).toBeUndefined();
  });
});

describe('getDocumentRows', () => {
  it('gives every serial number its own row and note', () => {
    expect(
      getDocumentRows([
        makeTransfer('1', { quantity: 2, serialNumbers: ['A', 'B'] }),
        makeTransfer('2', {
          article: makeItem({ id: 'item-2' }),
          quantity: 5,
        }),
        makeTransfer('3', { serialNumbers: ['C'], note: 'Bez kofera' }),
      ])
    ).toMatchObject([
      { quantity: 1, serialNumbers: ['A'], note: '' },
      { quantity: 1, serialNumbers: ['B'], note: '' },
      { quantity: 1, serialNumbers: ['C'], note: 'Bez kofera' },
      { quantity: 5, serialNumbers: [] },
    ]);
  });
});

describe('getDeliveryNoteRows', () => {
  it('merges transfers of the same tool into one row', () => {
    const transfers = [
      makeTransfer('1', { serialNumbers: ['A'], note: 'Sa koferom' }),
      makeTransfer('2', { serialNumbers: ['B'], note: 'Sa koferom' }),
      makeTransfer('3', {
        article: makeItem({ id: 'item-2', name: 'Burgije' }),
        quantity: 5,
      }),
    ];
    expect(getDeliveryNoteRows(transfers)).toMatchObject([
      { quantity: 2, serialNumbers: ['A', 'B'], note: 'Sa koferom' },
      { quantity: 5, serialNumbers: [] },
    ]);
    expect(getTotalQuantity(transfers)).toBe(7);
    // Rows must not change the loaded transfers.
    expect(transfers[0].serialNumbers).toEqual(['A']);
  });
});
