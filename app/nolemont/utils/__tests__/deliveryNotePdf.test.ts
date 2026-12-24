import i18n from '@/i18n';
import { makeItem, makeTransfer } from '@/app/nolemont/testing/factories';
import { DeliveryNote } from '@/app/nolemont/types';
import { buildDeliveryNotePdf } from '@/app/nolemont/utils/deliveryNotePdf';
import { getDeliveryNoteFileName } from '@/app/nolemont/utils/deliveryNotes';

const site = { id: 'site-a', name: 'Air Serbia', address: 'Surčin' };
const transfers = [
  makeTransfer('1', { serialNumbers: ['A1'] }),
  makeTransfer('2', { serialNumbers: ['A2'] }),
  makeTransfer('3', {
    article: makeItem({ id: 'item-2', name: 'Zaštitni šlem' }),
    quantity: 5,
  }),
];
const note = {
  id: 'note-1',
  number: '142/2026',
  issuedAt: '2026-12-23T10:00:00.000Z',
  issuePlace: 'Beograd',
  issuedBy: 'Marko Marković',
  receivedBy: '',
  note: '',
  fromLocation: site,
  toLocation: site,
  transfers,
} as unknown as DeliveryNote;

describe('delivery note PDF', () => {
  it('has a file name without characters that Windows does not allow', () => {
    expect(getDeliveryNoteFileName(note, i18n.t, 'pdf')).toBe(
      'Otpremnica 142-2026.pdf'
    );
  });

  it('has a row for each serial number and the total', () => {
    const content = JSON.stringify(buildDeliveryNotePdf(note, i18n.t).content);
    expect(content).toContain('OTPREMNICA BR. 142/2026');
    expect(content).toContain('"SN: A1"');
    expect(content).toContain('"SN: A2"');
    expect(content).toContain('Zaštitni šlem');
    expect(content).toContain('Marko Marković');
    expect(content).toContain('"text":"7"');
  });
});
