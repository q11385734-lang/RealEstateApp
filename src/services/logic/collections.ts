import type { AppState } from '../../types/appState'
import { parseIsoDate } from './dates'
import { generateRentSchedule } from './rentEngine'

export interface DelinquentRow {
  contractId: string
  tenantName: string
  unitNumber: string
  buildingName: string
  dueDate: string
  amount: number
  daysOverdue: number
}

export function getDelinquents(state: AppState, now = new Date()): DelinquentRow[] {
  const out: DelinquentRow[] = []
  for (const c of Object.values(state.contracts.byId)) {
    if (c.status !== 'active') continue
    const dues = generateRentSchedule(c, now)
    for (const d of dues) {
      if (d.status !== 'overdue') continue
      const due = parseIsoDate(d.dueDate)
      const daysOverdue = Math.max(0, Math.floor((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)))

      const tenant = state.tenants.byId[c.tenantId]
      const unit = state.units.byId[c.unitId]
      const building = unit ? state.buildings.byId[unit.buildingId] : undefined
      out.push({
        contractId: c.id,
        tenantName: tenant?.displayName ?? '—',
        unitNumber: unit?.unitNumber ?? '—',
        buildingName: building?.name ?? '—',
        dueDate: d.dueDate,
        amount: d.amount,
        daysOverdue,
      })
    }
  }
  return out.sort((a, b) => b.daysOverdue - a.daysOverdue)
}

