import type { TFunction } from 'i18next';
import type { Alignment, Borders, Fill, Font, Workbook } from 'exceljs';
import {
  DeliveryNote,
  getInventoryDisplayName,
  TransferLocation,
} from '@/app/nolemont/types';
import {
  DeliveryNoteRow,
  getDeliveryNoteFileName,
  getDeliveryNoteRows,
  getTotalQuantity,
} from '@/app/nolemont/utils/deliveryNotes';
import { formatDateTime } from '@/app/nolemont/utils/format';

const XLSX_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Layout of the paper form: column widths, colors and the number of rows.
const COLUMN_WIDTHS = [8, 14, 42, 12, 12, 28];
const TABLE_HEADER_ROW = 8;
const MIN_TABLE_ROWS = 7;
const LINE_HEIGHT = 13;

const fill = (argb: string): Fill => ({
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb },
  bgColor: { argb },
});
const DARK_BLUE = fill('FF1F4E78');
const LIGHT_BLUE = fill('FFD9E1F2');
const GRAY = fill('FFF2F2F2');

const font = (options: Partial<Font> = {}): Partial<Font> => ({
  name: 'Arial',
  family: 2,
  size: 10,
  ...options,
});
const WHITE = { argb: 'FFFFFFFF' };

const line = { style: 'thin' as const, color: { argb: 'FF808080' } };
const BORDER: Partial<Borders> = {
  top: line,
  left: line,
  bottom: line,
  right: line,
};

const LEFT: Partial<Alignment> = {
  horizontal: 'left',
  vertical: 'middle',
  indent: 1,
  wrapText: true,
};
const CENTER: Partial<Alignment> = { horizontal: 'center', vertical: 'middle' };

const joinPlace = ({ name, address }: TransferLocation) =>
  [name, address].filter(Boolean).join(', ');

const getToolText = (row: DeliveryNoteRow, t: TFunction) => {
  const displayName = getInventoryDisplayName(row.article);
  // Many tool names already contain the brand and the model.
  const name = row.article.name.includes(displayName)
    ? row.article.name
    : `${row.article.name} ${displayName}`;
  return row.serialNumbers.length > 0
    ? `${name} (${t('pieces.serial_number_short')} ${row.serialNumbers.join(', ')})`
    : name;
};

/** Excel does not grow merged or wrapped rows by itself when a file opens. */
const getRowHeight = (cells: [text: string, width: number][], min: number) => {
  const lines = Math.max(
    ...cells.map(([text, width]) =>
      text
        .split('\n')
        .reduce(
          (total, part) =>
            total + Math.max(1, Math.ceil(part.length / (width - 4))),
          0
        )
    )
  );
  return Math.max(min, lines * LINE_HEIGHT + 8);
};

/** Fills the workbook with the same layout as the company's Excel form. */
export const fillDeliveryNoteWorkbook = (
  workbook: Workbook,
  note: DeliveryNote,
  t: TFunction
) => {
  const sheet = workbook.addWorksheet(t('delivery_notes.excel_sheet'), {
    pageSetup: {
      paperSize: 9,
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: `${TABLE_HEADER_ROW}:${TABLE_HEADER_ROW}`,
      margins: {
        left: 0.75,
        right: 0.75,
        top: 1,
        bottom: 1,
        header: 0.5,
        footer: 0.5,
      },
    },
  });
  sheet.columns = COLUMN_WIDTHS.map(width => ({ width }));

  const setCell = (
    address: string,
    value: string | number | { formula: string; result: number } | null,
    style: {
      font?: Partial<Font>;
      fill?: Fill;
      alignment?: Partial<Alignment>;
    } = {}
  ) => {
    const cell = sheet.getCell(address);
    cell.value = value;
    cell.font = style.font ?? font();
    cell.alignment = style.alignment ?? LEFT;
    cell.border = BORDER;
    if (style.fill) cell.fill = style.fill;
  };
  /** Two halves of the form, columns A to C and D to F. */
  const setHalves = (
    row: number,
    height: number,
    left: string | null,
    right: string | null,
    leftStyle?: Parameters<typeof setCell>[2],
    rightStyle = leftStyle
  ) => {
    setCell(`A${row}`, left, leftStyle);
    setCell(`D${row}`, right, rightStyle);
    sheet.mergeCells(`A${row}:C${row}`);
    sheet.mergeCells(`D${row}:F${row}`);
    sheet.getRow(row).height = getRowHeight(
      [
        [left ?? '', 64],
        [right ?? '', 52],
      ],
      height
    );
  };
  const section = { font: font({ bold: true }), fill: LIGHT_BLUE };

  setHalves(
    1,
    26,
    `${t('delivery_notes.document.title')} ${note.number}`,
    `${t('delivery_notes.issued_at_label')} ${formatDateTime(note.issuedAt)} ${t('delivery_notes.hour_unit')}`,
    { font: font({ bold: true, size: 12, color: WHITE }), fill: DARK_BLUE },
    section
  );
  setHalves(
    2,
    22,
    `${t('delivery_notes.issue_place_label')} ${note.issuePlace || '—'}`,
    null
  );
  setHalves(
    4,
    22,
    t('delivery_notes.document.sender'),
    t('delivery_notes.document.recipient'),
    section
  );
  setHalves(
    5,
    20,
    `${t('delivery_notes.document.from')}: ${joinPlace(note.fromLocation)}`,
    `${t('delivery_notes.document.to')}: ${joinPlace(note.toLocation)}`
  );

  const headerStyle = {
    font: font({ bold: true, color: WHITE }),
    fill: DARK_BLUE,
  };
  [
    t('delivery_notes.document.row_number'),
    t('delivery_notes.document.code'),
    t('delivery_notes.document.tool'),
    t('delivery_notes.document.unit'),
    t('common.quantity'),
    t('common.note'),
  ].forEach((label, index) =>
    setCell(`${'ABCDEF'[index]}${TABLE_HEADER_ROW}`, label, {
      ...headerStyle,
      alignment: [0, 3, 4].includes(index) ? CENTER : LEFT,
    })
  );
  sheet.getRow(TABLE_HEADER_ROW).height = 24;

  const rows = getDeliveryNoteRows(note.transfers);
  const firstRow = TABLE_HEADER_ROW + 1;
  const rowCount = Math.max(rows.length, MIN_TABLE_ROWS);
  for (let index = 0; index < rowCount; index += 1) {
    const row = rows[index];
    const number = firstRow + index;
    const tool = row ? getToolText(row, t) : '';
    setCell(`A${number}`, index + 1, { alignment: CENTER });
    setCell(`B${number}`, row?.article.code ?? null);
    setCell(`C${number}`, tool || null);
    setCell(`D${number}`, row?.article.unit ?? null, { alignment: CENTER });
    setCell(`E${number}`, row?.quantity ?? null, { alignment: CENTER });
    setCell(`F${number}`, row?.note || null);
    sheet.getRow(number).height = getRowHeight(
      [
        [tool, COLUMN_WIDTHS[2]],
        [row?.note ?? '', COLUMN_WIDTHS[5]],
      ],
      21
    );
  }

  const totalRow = firstRow + rowCount;
  const totalStyle = { font: font({ bold: true }), fill: GRAY };
  setCell(`A${totalRow}`, `${t('delivery_notes.document.total')}:`, {
    ...totalStyle,
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  sheet.mergeCells(`A${totalRow}:D${totalRow}`);
  setCell(
    `E${totalRow}`,
    {
      formula: `SUM(E${firstRow}:E${totalRow - 1})`,
      result: getTotalQuantity(note.transfers),
    },
    { ...totalStyle, alignment: CENTER }
  );
  setCell(`F${totalRow}`, null, totalStyle);
  sheet.getRow(totalRow).height = 22;

  const noteRow = totalRow + 2;
  const noteText = [
    note.note,
    `${t('common.note_label')} ${t('delivery_notes.document.receipt_note')}`,
  ]
    .filter(Boolean)
    .join('\n');
  setCell(`A${noteRow}`, noteText, { fill: GRAY });
  sheet.mergeCells(`A${noteRow}:F${noteRow}`);
  sheet.getRow(noteRow).height = getRowHeight([[noteText, 116]], 28);

  const fullName = t('delivery_notes.document.full_name');
  const signature = `${t('delivery_notes.document.signature')}: ${'_'.repeat(23)}`;
  setHalves(
    noteRow + 2,
    22,
    t('delivery_notes.document.issued_by'),
    t('delivery_notes.document.received_by'),
    section
  );
  setHalves(
    noteRow + 3,
    22,
    `${fullName}: ${note.issuedBy}`,
    `${fullName}: ${note.receivedBy}`
  );
  setHalves(noteRow + 4, 22, null, null);
  setHalves(noteRow + 5, 22, signature, signature);
};

/** The Excel library is large, so it loads on first use. */
export const downloadDeliveryNoteExcel = async (
  note: DeliveryNote,
  t: TFunction
) => {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  fillDeliveryNoteWorkbook(workbook, note, t);
  const url = URL.createObjectURL(
    new Blob([await workbook.xlsx.writeBuffer()], { type: XLSX_TYPE })
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = getDeliveryNoteFileName(note, t, 'xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  // The browser still reads the file for a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
