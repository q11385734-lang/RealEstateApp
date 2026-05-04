import type { BillingCycleMonths, CurrencyCode } from '../../types/entities'

export type ConfidenceColor = 'green' | 'amber' | 'red'

export interface ExtractedField<T> {
  value: T | null
  confidence: number // 0..1
  color: ConfidenceColor
}

export interface ExtractedContractData {
  tenantName: ExtractedField<string>
  landlordName: ExtractedField<string>
  unitNumber: ExtractedField<string>
  startDate: ExtractedField<string>
  endDate: ExtractedField<string>
  rentAmount: ExtractedField<number>
  currency: ExtractedField<CurrencyCode>
  billingCycleMonths: ExtractedField<BillingCycleMonths>
  overallConfidence: number
}

export async function extractContractData(_pdfFile: File): Promise<ExtractedContractData> {
  void _pdfFile
  // Mock: simulate latency + "AI extraction"
  await sleep(600 + Math.random() * 600)

  const tenantName = makeField(sample(['Ahmed Ali', 'Sara Hassan', 'Omar Nasser']))
  const landlordName = makeField(sample(['Al Noor Properties', 'Riyadh Holdings', 'مالك العقار']))
  const unitNumber = makeField(sample(['A-101', 'B-12', '3-2']))
  const startDate = makeField(sample(['2026-01-01', '2026-02-15', '2026-03-01']))
  const endDate = makeField(sample(['2027-01-01', '2026-08-15', '2027-03-01']))
  const rentAmount = makeField(sample([24000, 36000, 18000]))
  const currency = makeField(sample<CurrencyCode>(['SAR', 'AED', 'USD']))
  const billingCycleMonths = makeField(sample<BillingCycleMonths>([1, 3, 6, 12]))

  const fields = [
    tenantName,
    landlordName,
    unitNumber,
    startDate,
    endDate,
    rentAmount,
    currency,
    billingCycleMonths,
  ]
  const overallConfidence = clamp01(fields.reduce((acc, f) => acc + f.confidence, 0) / fields.length)

  return {
    tenantName,
    landlordName,
    unitNumber,
    startDate,
    endDate,
    rentAmount,
    currency,
    billingCycleMonths,
    overallConfidence,
  }
}

function makeField<T>(value: T): ExtractedField<T> {
  const confidence = clamp01(0.55 + Math.random() * 0.45)
  const color: ConfidenceColor = confidence >= 0.85 ? 'green' : confidence >= 0.7 ? 'amber' : 'red'
  return { value, confidence, color }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function sample<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}
