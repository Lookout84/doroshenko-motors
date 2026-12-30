import ExcelJS from 'exceljs'
import type { CsvCell } from './csv'

export interface XlsxColumn {
  header: string
  width?: number
}

export interface XlsxSheet {
  name: string
  columns: XlsxColumn[]
  rows: CsvCell[][]
}

// Формує .xlsx в оперативній пам'яті (обсяг складу/замовлень — сотні рядків).
export async function buildXlsx(sheet: XlsxSheet): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet(sheet.name)

  worksheet.columns = sheet.columns.map((column) => ({
    header: column.header,
    width: column.width ?? 18,
  }))

  for (const row of sheet.rows) {
    worksheet.addRow(row.map((cell) => (cell === null || cell === undefined ? '' : cell)))
  }

  worksheet.getRow(1).font = { bold: true }
  worksheet.views = [{ state: 'frozen', ySplit: 1 }]

  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer as ArrayBuffer)
}

export const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
