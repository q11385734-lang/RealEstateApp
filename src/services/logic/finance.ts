import type { AppState } from '../../types/appState'
import type { Contract } from '../../types/entities'
import { parseIsoDate } from './dates'
import { generateRentSchedule } from './rentEngine'

export interface IncomeSummary {
  grossRent: number
  maintenanceCost: number
  netIncome: number
}

export function calculateIncomeSummary(state: AppState, opts?: { from?: string; to?: string }) {
  const from = opts?.from ? parseIsoDate(opts.from) : null
  const to = opts?.to ? parseIsoDate(opts.to) : null

  const contracts = Object.values(state.contracts.byId)
  const grossRent = sumGrossRent(contracts, from, to)

  const maintenanceCost = Object.values(state.maintenance.byId).reduce((acc, m) => {
    const when = parseIsoDate(m.requestedAt.slice(0, 10))
    if (from && when < from) return acc
    if (to && when > to) return acc
    return acc + (Number.isFinite(m.cost) ? m.cost : 0)
  }, 0)

  return {
    grossRent,
    maintenanceCost,
    netIncome: grossRent - maintenanceCost,
  } satisfies IncomeSummary
}

function sumGrossRent(contracts: Contract[], from: Date | null, to: Date | null) {
  let total = 0
  for (const c of contracts) {
    const dues = generateRentSchedule(c)
    for (const d of dues) {
      const when = parseIsoDate(d.dueDate)
      if (from && when < from) continue
      if (to && when > to) continue
      total += d.amount
    }
  }
  return total
}
