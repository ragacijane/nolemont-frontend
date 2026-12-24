import type { TFunction } from 'i18next';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import {
  DeliveryNote,
  getInventoryDisplayName,
  TransferLocation,
} from '@/app/nolemont/types';
import {
  getDeliveryNoteFileName,
  getDeliveryNoteRows,
  getTotalQuantity,
} from '@/app/nolemont/utils/deliveryNotes';
import { formatDateTime } from '@/app/nolemont/utils/format';

const labeled = (label: string, value: string): Content => ({
  stack: [
    { text: label, style: 'label' },
    { text: value || '—', bold: true },
  ],
  margin: [0, 0, 0, 6],
});

/** Same content and order as DeliveryNoteDetailsView, on A4. */
export const buildDeliveryNotePdf = (
  note: DeliveryNote,
  t: TFunction
): TDocumentDefinitions => {
  const place = (label: string, location: TransferLocation): Content => ({
    stack: [
      labeled(label, location.name),
      ...(location.address
        ? [labeled(t('common.address'), location.address)]
        : []),
    ],
  });

  const signature = (title: string, name: string): Content => ({
    stack: [
      { text: title, bold: true, margin: [0, 0, 0, 14] },
      { text: name || ' ' },
      { canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2 }] },
      {
        text: t('delivery_notes.document.full_name'),
        style: 'label',
        margin: [0, 3, 0, 34],
      },
      { canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2 }] },
      {
        text: t('delivery_notes.document.signature'),
        style: 'label',
        margin: [0, 3, 0, 0],
      },
    ],
  });

  const rows = getDeliveryNoteRows(note.transfers).map((row, index) => {
    const displayName = getInventoryDisplayName(row.article);
    return [
      `${index + 1}.`,
      row.article.code,
      {
        stack: [
          { text: displayName, bold: true },
          ...(displayName === row.article.name ? [] : [row.article.name]),
          ...(row.serialNumbers.length > 0
            ? [
                `${t('pieces.serial_number_short')} ${row.serialNumbers.join(', ')}`,
              ]
            : []),
        ],
      },
      row.article.unit,
      { text: String(row.quantity), alignment: 'right' as const },
      row.note,
    ];
  });

  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 50],
    info: { title: `${t('delivery_notes.note')} ${note.number}` },
    defaultStyle: { fontSize: 10 },
    styles: {
      label: { fontSize: 8, color: '#555555' },
      tableHeader: { bold: true, fillColor: '#eeeeee' },
    },
    footer: (page, pages) => ({
      text: `${page} / ${pages}`,
      alignment: 'center',
      fontSize: 8,
      margin: [0, 20, 0, 0],
    }),
    content: [
      {
        columns: [
          {
            text: `${t('delivery_notes.document.title')} ${note.number}`,
            fontSize: 16,
            bold: true,
          },
          {
            width: 'auto',
            stack: [
              `${t('delivery_notes.issued_at_label')} ${formatDateTime(note.issuedAt)}`,
              `${t('delivery_notes.issue_place_label')} ${note.issuePlace || '—'}`,
            ],
          },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        columns: [
          place(t('delivery_notes.document.from'), note.fromLocation),
          place(t('delivery_notes.document.to'), note.toLocation),
        ],
        columnGap: 20,
        margin: [0, 0, 0, 10],
      },
      {
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ['auto', 'auto', '*', 'auto', 'auto', 90],
          body: [
            [
              t('delivery_notes.document.row_number'),
              t('common.code'),
              t('delivery_notes.document.tool'),
              t('delivery_notes.document.unit'),
              t('common.quantity'),
              t('common.note'),
            ].map(text => ({ text, style: 'tableHeader' })),
            ...rows,
            [
              {
                text: t('delivery_notes.document.total'),
                colSpan: 4,
                alignment: 'right',
                bold: true,
              },
              '',
              '',
              '',
              {
                text: String(getTotalQuantity(note.transfers)),
                alignment: 'right',
                bold: true,
              },
              '',
            ],
          ],
        },
        layout: {
          hLineColor: () => '#999999',
          vLineColor: () => '#999999',
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
        },
      },
      ...(note.note
        ? [{ text: note.note, margin: [0, 12, 0, 0] } as Content]
        : []),
      {
        text: `${t('common.note_label')} ${t('delivery_notes.document.receipt_note')}`,
        margin: [0, 12, 0, 24],
      },
      {
        unbreakable: true,
        columnGap: 40,
        columns: [
          signature(t('delivery_notes.document.issued_by'), note.issuedBy),
          signature(t('delivery_notes.document.received_by'), note.receivedBy),
        ],
      },
    ],
  };
};

/** The PDF library and its fonts are large, so they load on first use. */
export const downloadDeliveryNotePdf = async (
  note: DeliveryNote,
  t: TFunction
) => {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  const pdf = pdfMake.createPdf(
    buildDeliveryNotePdf(note, t),
    undefined,
    undefined,
    fonts as unknown as Record<string, string>
  );
  await new Promise<void>(resolve => {
    pdf.download(getDeliveryNoteFileName(note, t, 'pdf'), resolve);
  });
};
