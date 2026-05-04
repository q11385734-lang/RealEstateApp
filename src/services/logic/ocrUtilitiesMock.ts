export type ConfidenceColor = 'green' | 'amber'

export interface OcrLine {
  description: string
  amount: number
  confidence: number
  color: ConfidenceColor
}

export interface OcrUtilitiesResult {
  vendor: string
  invoiceDate: string
  lines: OcrLine[]
  total: number
}

export async function ocrUtilitiesMock(_file: File): Promise<OcrUtilitiesResult> {
  void _file
  await new Promise((r) => setTimeout(r, 450 + Math.random() * 450))

  const lines: OcrLine[] = [
    make('Electricity', 620),
    make('Water', 210),
    make('Internet', 299),
  ]
  const total = lines.reduce((a, l) => a + l.amount, 0)
  return {
    vendor: sample(['SEC', 'Water Co', 'ISP Provider']),
    invoiceDate: sample(['2026-04-05', '2026-04-10', '2026-04-18']),
    lines,
    total,
  }
}

function make(description: string, amount: number): OcrLine {
  const confidence = clamp01(0.7 + Math.random() * 0.28)
  const color: ConfidenceColor = confidence >= 0.85 ? 'green' : 'amber'
  return { description, amount, confidence, color }
}

function sample<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}

