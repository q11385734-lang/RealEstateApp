import type { AppState } from '../../types/appState'
import type { Role } from '../../types/rbac'
import { diffInDays, parseIsoDate } from './dates'
import { generateRentSchedule } from './rentEngine'

export interface InternalNotification {
  id: string
  channel: 'whatsapp'
  toRole: Role
  title: string
  message: string
  scheduledFor: string // ISO datetime
  severity: 'info' | 'warning'
  related: { contractId: string; tenantId?: string; unitId?: string }
}

export function buildUpcomingRentWhatsAppNotifications(args: {
  state: AppState
  daysBefore?: number
  now?: Date
}) {
  const daysBefore = args.daysBefore ?? 5
  const now = args.now ?? new Date()

  const out: InternalNotification[] = []
  for (const contract of Object.values(args.state.contracts.byId)) {
    const dues = generateRentSchedule(contract, now)
    for (const due of dues) {
      if (due.status !== 'due') continue
      const dueDate = parseIsoDate(due.dueDate)
      const delta = diffInDays(dueDate, now)
      if (delta !== daysBefore) continue

      const tenant = args.state.tenants.byId[contract.tenantId]
      const unit = args.state.units.byId[contract.unitId]

      out.push({
        id: `notif_${contract.id}_${due.dueDate}`,
        channel: 'whatsapp',
        toRole: 'employee',
        title: 'تنبيه قرب استحقاق إيجار',
        message: `متبقي ${daysBefore} أيام لاستحقاق إيجار (${tenant?.displayName ?? 'Tenant'}) للوحدة (${unit?.unitNumber ?? 'Unit'}) بتاريخ ${due.dueDate}.`,
        scheduledFor: new Date(now.getTime() + 1000 * 5).toISOString(),
        severity: 'warning',
        related: { contractId: contract.id, tenantId: contract.tenantId, unitId: contract.unitId },
      })
    }
  }
  return out
}

export async function sendInternalWhatsAppNotification(_n: InternalNotification) {
  void _n
  // Mock send
  await new Promise((r) => setTimeout(r, 250 + Math.random() * 250))
  return { ok: true }
}
