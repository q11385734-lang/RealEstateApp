import type { ImportTarget } from '../../types/appState'

export interface CsvParseResult {
  headers: string[]
  rows: Record<string, string>[]
}

export interface ColumnMapping {
  sourceHeader: string
  targetField: string
}

export interface CsvImportPreview {
  target: ImportTarget
  mapping: ColumnMapping[]
  sample: Record<string, unknown>[]
  warnings: string[]
}

export function parseCsv(text: string): CsvParseResult {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length === 0) return { headers: [], rows: [] }

  const headers = splitCsvLine(lines[0] ?? '')
  const rows: Record<string, string>[] = []

  for (const line of lines.slice(1)) {
    const cols = splitCsvLine(line)
    const row: Record<string, string> = {}
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? ''
    })
    rows.push(row)
  }

  return { headers, rows }
}

export function buildAutoMapping(target: ImportTarget, headers: string[]): ColumnMapping[] {
  const targetFields = suggestedTargetFields[target]
  const normalized = headers.map((h) => ({ raw: h, key: normalizeHeader(h) }))

  const mapping: ColumnMapping[] = []
  for (const f of targetFields) {
    const hit = normalized.find((h) => h.key === normalizeHeader(f))
    if (hit) mapping.push({ sourceHeader: hit.raw, targetField: f })
  }
  return mapping
}

export function previewCsvImport(args: {
  target: ImportTarget
  csv: CsvParseResult
  mapping: ColumnMapping[]
  limit?: number
}): CsvImportPreview {
  const { target, csv, mapping } = args
  const limit = args.limit ?? 10

  const warnings: string[] = []
  if (csv.headers.length === 0) warnings.push('CSV فارغ أو لم يتم التعرف على العناوين.')

  const sample = csv.rows.slice(0, limit).map((r) => {
    const out: Record<string, unknown> = {}
    for (const m of mapping) out[m.targetField] = r[m.sourceHeader] ?? ''
    return out
  })

  const mappedTargets = new Set(mapping.map((m) => m.targetField))
  for (const f of suggestedTargetFields[target]) {
    if (!mappedTargets.has(f)) warnings.push(`الحقل غير مربوط: ${f}`)
  }

  return { target, mapping, sample, warnings }
}

function splitCsvLine(line: string) {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      const next = line[i + 1]
      if (inQuotes && next === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur.trim())
  return out
}

function normalizeHeader(h: string) {
  return h.toLowerCase().replace(/[\s_-]+/g, '').replace(/[^\p{L}\p{N}]/gu, '')
}

const suggestedTargetFields: Record<ImportTarget, string[]> = {
  landlords: ['displayName', 'phone', 'email'],
  tenants: ['displayName', 'phone', 'email'],
  buildings: ['name', 'address', 'city', 'landlordId'],
  units: ['unitNumber', 'floor', 'bedrooms', 'bathrooms', 'areaSqm', 'status', 'buildingId'],
  contracts: [
    'unitId',
    'tenantId',
    'landlordId',
    'status',
    'currency',
    'startDate',
    'endDate',
    'rentAmount',
    'billingCycleMonths',
    'graceDays',
  ],
  maintenance: [
    'buildingId',
    'unitId',
    'landlordId',
    'tenantId',
    'title',
    'description',
    'status',
    'priority',
    'cost',
    'requestedAt',
    'resolvedAt',
  ],
  invoices: [
    'invoiceNumber',
    'type',
    'status',
    'currency',
    'buildingId',
    'unitId',
    'contractId',
    'landlordId',
    'tenantId',
    'issueDate',
    'dueDate',
    'subtotal',
    'total',
  ],
}
