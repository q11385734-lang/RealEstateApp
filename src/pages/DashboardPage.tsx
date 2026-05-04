import { Landmark, Receipt, ShieldCheck, TrendingUp, TriangleAlert, Wrench } from 'lucide-react'
import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { useAppState } from '../context/AppStateContext'
import { useRole } from '../context/RoleContext'
import { Badge } from '../components/ui/Badge'
import { DataTable } from '../components/ui/DataTable'
import { StatCard } from '../components/ui/StatCard'
import { calculateIncomeSummary } from '../services/logic/finance'
import { getDelinquents } from '../services/logic/collections'

export function DashboardPage() {
  const { state } = useAppState()
  const { role, session } = useRole()

  const adminSummary = useMemo(() => calculateIncomeSummary(state), [state])
  const delinquents = useMemo(() => getDelinquents(state), [state])

  const ownerState = useMemo(() => {
    if (!session.actingLandlordId) return null
    const landlordId = session.actingLandlordId
    const buildings = Object.values(state.buildings.byId).filter((b) => b.landlordId === landlordId)
    const buildingIds = new Set(buildings.map((b) => b.id))
    const unitIds = new Set(Object.values(state.units.byId).filter((u) => buildingIds.has(u.buildingId)).map((u) => u.id))
    const contracts = Object.values(state.contracts.byId).filter((c) => c.landlordId === landlordId && unitIds.has(c.unitId))
    const contractIds = new Set(contracts.map((c) => c.id))
    const maintenance = Object.values(state.maintenance.byId).filter((m) => m.landlordId === landlordId)
    const invoices = Object.values(state.invoices.byId).filter((i) => i.landlordId === landlordId && (!i.contractId || contractIds.has(i.contractId)))
    return { buildings, contracts, maintenance, invoices }
  }, [state, session.actingLandlordId])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900">لوحة التحكم</div>
            <div className="text-[12px] text-slate-500">
              تتغير تلقائياً حسب الدور. العرض مضغوط (Compact) مشابه لجداول الإكسيل.
            </div>
          </div>
          <Badge tone={role === 'admin' ? 'indigo' : role === 'employee' ? 'amber' : role === 'owner' ? 'green' : 'slate'}>
            {role.toUpperCase()}
          </Badge>
        </div>
      </div>

      {role === 'admin' ? (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <StatCard title="Gross rent" value={`${fmtMoney(adminSummary.grossRent)} SAR`} hint="All contract schedules" icon={<TrendingUp className="h-4 w-4" />} />
            <StatCard title="Maintenance" value={`${fmtMoney(adminSummary.maintenanceCost)} SAR`} hint="All maintenance costs" icon={<Wrench className="h-4 w-4" />} />
            <StatCard title="Net income" value={`${fmtMoney(adminSummary.netIncome)} SAR`} hint="Gross - maintenance" icon={<Receipt className="h-4 w-4" />} />
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <KpiMini label="Buildings" value={state.buildings.allIds.length} icon={<Landmark className="h-4 w-4" />} />
            <KpiMini label="Invoices" value={state.invoices.allIds.length} icon={<Receipt className="h-4 w-4" />} />
          </div>
        </>
      ) : null}

      {role === 'employee' ? (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <StatCard title="Delinquents" value={delinquents.length} hint="Overdue rent dues" icon={<TriangleAlert className="h-4 w-4" />} />
            <StatCard title="Issued invoices" value={Object.values(state.invoices.byId).filter((i) => i.status === 'issued').length} hint="Needs collection" icon={<Receipt className="h-4 w-4" />} />
            <StatCard title="Open maintenance" value={Object.values(state.maintenance.byId).filter((m) => m.status !== 'done' && m.status !== 'cancelled').length} hint="Work queue" icon={<Wrench className="h-4 w-4" />} />
          </div>

          <DataTable
            rows={delinquents.slice(0, 50)}
            getRowKey={(r) => `${r.contractId}_${r.dueDate}`}
            columns={[
              { key: 'tenant', header: 'Tenant', cell: (r) => <span className="font-semibold">{r.tenantName}</span> },
              { key: 'unit', header: 'Unit', cell: (r) => r.unitNumber, widthClassName: 'w-[90px]' },
              { key: 'building', header: 'Building', cell: (r) => r.buildingName },
              { key: 'due', header: 'Due', cell: (r) => <span className="font-mono">{r.dueDate}</span>, widthClassName: 'w-[120px]' },
              { key: 'amount', header: 'Amount', align: 'right', cell: (r) => <span className="font-semibold">{fmtMoney(r.amount)}</span>, widthClassName: 'w-[120px]' },
              {
                key: 'over',
                header: 'Days overdue',
                align: 'right',
                cell: (r) => <Badge tone="red">{r.daysOverdue}</Badge>,
                widthClassName: 'w-[120px]',
              },
            ]}
          />
        </>
      ) : null}

      {role === 'owner' ? (
        <>
          {!session.actingLandlordId ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              اختر مالك من الأعلى (Owner…) لعرض صافي الدخل لعقاراته فقط.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <StatCard
                  title="Buildings"
                  value={ownerState?.buildings.length ?? 0}
                  hint="Owned buildings"
                  icon={<Landmark className="h-4 w-4" />}
                />
                <StatCard
                  title="Contracts"
                  value={ownerState?.contracts.length ?? 0}
                  hint="Owned contracts"
                  icon={<ShieldCheck className="h-4 w-4" />}
                />
                <StatCard
                  title="Net income (approx.)"
                  value={`${fmtMoney(ownerNet(state, session.actingLandlordId))} SAR`}
                  hint="Filtered by landlord"
                  icon={<Receipt className="h-4 w-4" />}
                />
              </div>

              <DataTable
                rows={(ownerState?.invoices ?? []).slice(0, 50)}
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
                  { key: 'due', header: 'Due', cell: (r) => <span className="font-mono">{r.dueDate}</span>, widthClassName: 'w-[120px]' },
                  { key: 'total', header: 'Total', align: 'right', cell: (r) => <span className="font-semibold">{fmtMoney(r.total)}</span>, widthClassName: 'w-[120px]' },
                ]}
              />
            </>
          )}
        </>
      ) : null}

      {role === 'tenant' ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-sm">
          <div className="font-semibold text-slate-900">Tenant view</div>
          <div className="mt-1 text-[12px] text-slate-500">يمكنك استعراض الفواتير ونتائج AI فقط.</div>
        </div>
      ) : null}
    </div>
  )
}

function KpiMini(props: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-semibold text-slate-500">{props.label}</div>
        <div className="text-slate-700">{props.icon}</div>
      </div>
      <div className="mt-1 text-xl font-semibold text-slate-900">{props.value}</div>
    </div>
  )
}

function ownerNet(state: Parameters<typeof calculateIncomeSummary>[0], landlordId: string) {
  const filtered = {
    ...state,
    contracts: {
      ...state.contracts,
      byId: Object.fromEntries(Object.entries(state.contracts.byId).filter(([, c]) => c.landlordId === landlordId)),
      allIds: state.contracts.allIds.filter((id) => state.contracts.byId[id]?.landlordId === landlordId),
    },
    maintenance: {
      ...state.maintenance,
      byId: Object.fromEntries(Object.entries(state.maintenance.byId).filter(([, m]) => m.landlordId === landlordId)),
      allIds: state.maintenance.allIds.filter((id) => state.maintenance.byId[id]?.landlordId === landlordId),
    },
  }
  return calculateIncomeSummary(filtered).netIncome
}

function fmtMoney(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n)
}

