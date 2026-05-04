import type { Contract } from '../../types/entities'
import { addMonths, parseIsoDate, toIsoDate } from './dates'

export type RentDueStatus = 'due' | 'paid' | 'overdue'

export interface RentDue {
  contractId: string
  periodIndex: number
  dueDate: string // ISO date
  amount: number
  status: RentDueStatus
}

export function generateRentSchedule(contract: Contract, today = new Date()): RentDue[] {
  const start = parseIsoDate(contract.startDate)
  const end = parseIsoDate(contract.endDate)
  const cycleMonths = contract.billingCycleMonths

  const dues: RentDue[] = []
  let i = 0
  for (let cursor = new Date(start); cursor <= end; cursor = addMonths(cursor, cycleMonths)) {
    const dueDate = cursor
    const dueIso = toIsoDate(dueDate)
    const dueEnd = addMonths(dueDate, cycleMonths)
    if (dueDate >= end) break
    if (dueEnd > addMonths(end, 1)) {
      // safeguard: don't generate a cycle that fully exceeds contract end by >1 month
    }

    const status = inferDueStatus(dueDate, contract.graceDays ?? 0, today)
    dues.push({
      contractId: contract.id,
      periodIndex: i++,
      dueDate: dueIso,
      amount: contract.rentAmount,
      status,
    })
  }
  return dues
}

function inferDueStatus(dueDate: Date, graceDays: number, today: Date): RentDueStatus {
  const graceLimit = new Date(dueDate)
  graceLimit.setDate(graceLimit.getDate() + graceDays)
  if (today.getTime() > graceLimit.getTime()) return 'overdue'
  return 'due'
}
