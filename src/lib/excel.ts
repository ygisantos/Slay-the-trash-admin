export type ExportValue = string | number | boolean | null | undefined;

export interface ExportSheet {
  name: string;
  headers: string[];
  rows: ExportValue[][];
  widths?: number[];
}

function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(/[\\/?*[\]:]/g, ' ').trim();
  return cleaned.slice(0, 31) || 'Sheet';
}

function normalizeCell(value: ExportValue): string | number | boolean | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'number' && !Number.isFinite(value)) {
    return null;
  }

  return value;
}

export function exportFileName(prefix: string): string {
  const date = new Date().toISOString().slice(0, 10);
  return `${prefix.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}-${date}.xlsx`;
}

export async function exportWorkbook(
  fileName: string,
  sheets: ExportSheet[],
): Promise<void> {
  if (sheets.length === 0) {
    throw new Error('There is no data to export.');
  }

  const workbook = sheets.map((sheet) => ({
    sheet: sanitizeSheetName(sheet.name),
    data: [
      sheet.headers.map((header) => ({
        value: header,
        type: String as StringConstructor,
        fontWeight: 'bold' as const,
        textColor: '#FFFFFF',
        backgroundColor: '#10291F',
        align: 'left' as const,
        height: 22,
      })),
      ...sheet.rows.map((row) => row.map((cell) => normalizeCell(cell))),
    ],
    columns: sheet.headers.map((_, index) => ({
      width: sheet.widths?.[index] ?? 18,
    })),
    stickyRowsCount: 1,
    showGridLines: true,
  }));

  const { default: writeXlsxFile } = await import('write-excel-file/browser');

  await writeXlsxFile(workbook, {
    fontFamily: 'Calibri',
    fontSize: 11,
    worker: false,
  }).toFile(fileName);
}
