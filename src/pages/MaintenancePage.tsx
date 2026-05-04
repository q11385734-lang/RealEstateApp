import { useMemo } from 'react'
import { Wrench } from 'lucide-react'
import { useAppState } from '../context/AppStateContext'
import { Guard } from '../components/Guard'
import { Badge } from '../components/ui/Badge'
import { DataTable } from '../components/ui/DataTable'

export function MaintenancePage() {
  const { state } = useAppState()
  const rows = useMemo(() => state.maintenance.allIds.map((id) => state.maintenance.byId[id]), [state])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Wrench className="h-4 w-4" /> Maintenance
            </div>
            <div className="mt-1 text-[12px] text-slate-500">تتبع أوامر الصيانة والتكاليف (Compact View).</div>
          </div>

          <Guard permission="maintenance.write" fallback={<Badge tone="amber">Read-only</Badge>}>
            <button
              type="button"
              className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              New request
            </button>
          </Guard>
        </div>
      </div>

      <DataTable
        rows={rows}
        getRowKey={(r) => r.id}
        columns={[
          { key: 'title', header: 'Title', cell: (r) => <span className="font-semibold">{r.title}</span> },
          { key: 'priority', header: 'Priority', cell: (r) => <Badge tone={r.priority === 'high' ? 'red' : r.priority === 'medium' ? 'amber' : 'slate'}>{r.priority}</Badge>, widthClassName: 'w-[110px]' },
          { key: 'status', header: 'Status', cell: (r) => <Badge tone={r.status === 'done' ? 'green' : r.status === 'cancelled' ? 'slate' : 'amber'}>{r.status}</Badge>, widthClassName: 'w-[110px]' },
          { key: 'cost', header: 'Cost', align: 'right', cell: (r) => <span className="font-semibold">{fmtMoney(r.cost)}</span>, widthClassName: 'w-[120px]' },
          { key: 'requested', header: 'Requested', cell: (r) => <span className="font-mono">{r.requestedAt.slice(0, 10)}</span>, widthClassName: 'w-[120px]' },
        ]}
      />
    </div>
  )
}

function fmtMoney(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n)
}

