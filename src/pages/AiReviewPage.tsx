import { useState } from 'react'
import { Bot, Upload } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { extractContractData } from '../services/logic/extractContractData'

export function AiReviewPage() {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Awaited<ReturnType<typeof extractContractData>> | null>(null)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Bot className="h-4 w-4" /> AI Review
            </div>
            <div className="mt-1 text-[12px] text-slate-500">
              Mock PDF extraction مع Confidence وتلوين (أخضر/أصفر/أحمر).
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800">
            <Upload className="h-4 w-4" />
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setBusy(true)
                setResult(null)
                try {
                  setResult(await extractContractData(f))
                } finally {
                  setBusy(false)
                  e.target.value = ''
                }
              }}
            />
            {busy ? 'Extracting…' : 'Upload PDF'}
          </label>
        </div>
      </div>

      {result ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <ResultCard title="Overall confidence">
            <div className="text-2xl font-semibold text-slate-900">{pct(result.overallConfidence)}</div>
            <div className="mt-1 text-[12px] text-slate-500">Randomized mock score</div>
          </ResultCard>

          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Extracted fields
              </div>
              <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                <Field label="Tenant" v={result.tenantName} />
                <Field label="Landlord" v={result.landlordName} />
                <Field label="Unit" v={result.unitNumber} />
                <Field label="Start" v={result.startDate} />
                <Field label="End" v={result.endDate} />
                <Field label="Rent" v={result.rentAmount} />
                <Field label="Currency" v={result.currency} />
                <Field label="Cycle (months)" v={result.billingCycleMonths} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-sm">
          ارفع أي PDF لعرض نتائج الاستخراج.
        </div>
      )}
    </div>
  )
}

function ResultCard(props: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-[11px] font-semibold text-slate-500">{props.title}</div>
      <div className="mt-1">{props.children}</div>
    </div>
  )
}

function Field<T>(props: {
  label: string
  v: { value: T | null; confidence: number; color: 'green' | 'amber' | 'red' }
}) {
  const tone = props.v.color === 'green' ? 'green' : props.v.color === 'amber' ? 'amber' : 'red'
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold text-slate-500">{props.label}</div>
        <Badge tone={tone}>{pct(props.v.confidence)}</Badge>
      </div>
      <div className="mt-1 truncate text-sm font-semibold text-slate-900">{String(props.v.value ?? '—')}</div>
    </div>
  )
}

function pct(n: number) {
  return `${Math.round(n * 100)}%`
}

