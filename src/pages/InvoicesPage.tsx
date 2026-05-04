import { useMemo, useState } from 'react'
import { FileText, Split, Upload } from 'lucide-react'
import { useAppState } from '../context/AppStateContext'
import { Badge } from '../components/ui/Badge'
import { DataTable } from '../components/ui/DataTable'
import { ocrUtilitiesMock } from '../services/logic/ocrUtilitiesMock'

export function InvoicesPage() {
  const { state } = useAppState()
  const invoices = useMemo(() => state.invoices.allIds.map((id) => state.invoices.byId[id]), [state])
  const [ocrBusy, setOcrBusy] = useState(false)
  const [ocr, setOcr] = useState<Awaited<ReturnType<typeof ocrUtilitiesMock>> | null>(null)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4" /> Invoices
            </div>
            <div className="mt-1 text-[12px] text-slate-500">
              إدارة الفواتير + تقسيم فواتير الخدمات (OCR Mock) في عرض مضغوط.
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setOcrBusy(true)
                setOcr(null)
                try {
                  setOcr(await ocrUtilitiesMock(f))
                } finally {
                  setOcrBusy(false)
                  e.target.value = ''
                }
              }}
            />
            {ocrBusy ? 'OCR…' : 'OCR utilities (mock)'}
          </label>
        </div>
      </div>

      <DataTable
        rows={invoices}
        getRowKey={(r) => r.id}
        columns={[
          { key: 'no', header: 'Invoice', cell: (r) => <span className="font-semibold">{r.invoiceNumber}</span> },
          { key: 'type', header: 'Type', cell: (r) => <Badge tone="slate">{r.type}</Badge>, widthClassName: 'w-[110px]' },
          {
            key: 'status',
            header: 'Status',
            cell: (r) => (
              <Badge tone={r.status === 'paid' ? 'green' : r.status === 'overdue' ? 'red' : r.status === 'issued' ? 'amber' : 'slate'}>
                {r.status}
              </Badge>
            ),
            widthClassName: 'w-[110px]',
          },
          { key: 'issue', header: 'Issue', cell: (r) => <span className="font-mono">{r.issueDate}</span>, widthClassName: 'w-[120px]' },
          { key: 'due', header: 'Due', cell: (r) => <span className="font-mono">{r.dueDate}</span>, widthClassName: 'w-[120px]' },
          { key: 'total', header: 'Total', align: 'right', cell: (r) => <span className="font-semibold">{fmtMoney(r.total)}</span>, widthClassName: 'w-[120px]' },
        ]}
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Split className="h-4 w-4" /> Utilities split (OCR Mock)
          </div>
          <div className="mt-1 text-[12px] text-slate-500">
            ارفع فاتورة خدمات (صورة/‏PDF) لتوليد بنود قابلة للتقسيم حسب الثقة.
          </div>

          {ocr ? (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-700">
                <Badge tone="indigo">{ocr.vendor}</Badge>
                <span className="font-mono text-[12px]">{ocr.invoiceDate}</span>
                <span className="ml-auto font-semibold">Total: {fmtMoney(ocr.total)} SAR</span>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-[12px]">
                  <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2 text-left">Item</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                      <th className="px-3 py-2 text-right">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ocr.lines.map((l, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        <td className="px-3 py-2 font-semibold text-slate-900">{l.description}</td>
                        <td className="px-3 py-2 text-right font-semibold">{fmtMoney(l.amount)}</td>
                        <td className="px-3 py-2 text-right">
                          <Badge tone={l.color === 'green' ? 'green' : 'amber'}>{pct(l.confidence)}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-600">
              لا توجد نتائج OCR بعد.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold text-slate-900">Invoice actions (placeholder)</div>
          <div className="mt-1 text-[12px] text-slate-500">
            هنا سنضيف لاحقاً: إنشاء فاتورة، ربطها بالعقد/الوحدة، وتسجيل التحصيل.
          </div>
        </div>
      </div>
    </div>
  )
}

function fmtMoney(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n)
}

function pct(n: number) {
  return `${Math.round(n * 100)}%`
}

