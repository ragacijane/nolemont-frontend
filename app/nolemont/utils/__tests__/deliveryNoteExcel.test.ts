/** @jest-environment node */
import ExcelJS from 'exceljs';
import i18n from '@/i18n';
import { makeItem, makeTransfer } from '@/app/nolemont/testing/factories';
import { DeliveryNote } from '@/app/nolemont/types';
import { fillDeliveryNoteWorkbook } from '@/app/nolemont/utils/deliveryNoteExcel';

const site = { id: 'site-a', name: 'Air Serbia', address: 'Surčin' };
const makeNote = (transfers: DeliveryNote['transfers']) =>
  ({
    id: 'note-1',
    number: '142/2026',
    issuedAt: '2026-12-23T10:00:00.000Z',
    issuePlace: 'Beograd',
    issuedBy: 'Marko Marković',
    receivedBy: 'Petar Petrović',
    note: '',
    fromLocation: site,
    toLocation: site,
    transfers,
  }) as unknown as DeliveryNote;

/** Writes the file and opens it again, as Excel would. */
const open = async (note: DeliveryNote) => {
  const workbook = new ExcelJS.Workbook();
  fillDeliveryNoteWorkbook(workbook, note, i18n.t);
  const saved = new ExcelJS.Workbook();
  await saved.xlsx.load(await workbook.xlsx.writeBuffer());
  return saved.worksheets[0];
};

describe('delivery note Excel', () => {
  it('keeps the cells of the company form', async () => {
    const sheet = await open(
      makeNote([
        makeTransfer('1', { serialNumbers: ['A1'] }),
        makeTransfer('2', { serialNumbers: ['A2'] }),
        makeTransfer('3', {
          article: makeItem({ id: 'item-2', name: 'Zaštitni šlem' }),
          quantity: 5,
        }),
      ])
    );
    const text = (address: string) => sheet.getCell(address).text;
    expect(text('A1')).toBe('OTPREMNICA BR. 142/2026');
    expect(text('A5')).toBe('Magacin otpreme: Air Serbia, Surčin');
    expect(text('B8')).toBe('Šifra artikla');
    // Every serial number has its own row.
    expect(text('C9')).toContain('(SN: A1)');
    expect(text('C10')).toContain('(SN: A2)');
    expect(text('E10')).toBe('1');
    expect(text('C11')).toContain('Zaštitni šlem');
    // Unused rows of the form stay numbered and empty.
    expect(text('A15')).toBe('7');
    expect(text('C15')).toBe('');
    expect(sheet.getCell('E16').value).toEqual({
      formula: 'SUM(E9:E15)',
      result: 7,
    });
    expect(text('A21')).toBe('Ime i prezime: Marko Marković');
    expect(text('D21')).toBe('Ime i prezime: Petar Petrović');
  });

  it('adds rows when there are more tools than the form has', async () => {
    const sheet = await open(
      makeNote(
        Array.from({ length: 9 }, (_, index) =>
          makeTransfer(String(index), {
            article: makeItem({ id: `item-${index}` }),
            quantity: 1,
          })
        )
      )
    );
    expect(sheet.getCell('E18').value).toEqual({
      formula: 'SUM(E9:E17)',
      result: 9,
    });
  });

  it('does not repeat the brand and model that the name contains', async () => {
    const article = makeItem({
      id: 'item-1',
      name: 'Brusilica Makita GA5030',
      brand: 'Makita',
      modelNumber: 'GA5030',
    });
    const sheet = await open(
      makeNote([makeTransfer('1', { article, serialNumbers: ['7'] })])
    );
    expect(sheet.getCell('C9').text).toBe('Brusilica Makita GA5030 (SN: 7)');
  });
});
