/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useState } from 'react'
import type { AppState, ImportTarget } from '../types/appState'
import type { Building, Contract, Invoice, Landlord, MaintenanceRequest, Tenant, Unit } from '../types/entities'
import { mockAppState } from '../mock/mockData'
import { newId } from '../services/id'
import { readJson, writeJson } from '../services/storage'

const STORAGE_KEY = 'repm.state.v1'

type ImportRecord = Record<string, unknown>

interface AppStateActions {
  resetToMock: () => void
  clearAll: () => void
  upsertLandlord: (p: Omit<Landlord, 'id' | 'createdAt'> & Partial<Pick<Landlord, 'id'>>) => void
  importRecords: (target: ImportTarget, records: ImportRecord[]) => { imported: number }
}

interface AppStateContextValue {
  state: AppState
  actions: AppStateActions
}

const AppStateContext = createContext<AppStateContextValue | null>(null)

export function AppStateProvider(props: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => readJson<AppState>(STORAGE_KEY) ?? mockAppState)

  const commit = (next: AppState) => {
    setState(next)
    writeJson(STORAGE_KEY, next)
  }

  const actions: AppStateActions = useMemo(
    () => ({
      resetToMock() {
        commit(mockAppState)
      },
      clearAll() {
        commit({
          version: 1,
          landlords: emptyTable(),
          tenants: emptyTable(),
          buildings: emptyTable(),
          units: emptyTable(),
          contracts: emptyTable(),
          maintenance: emptyTable(),
          invoices: emptyTable(),
        })
      },
      upsertLandlord(p) {
        const id = (p.id ?? newId('ll')) as Landlord['id']
        const next: Landlord = {
          id,
          displayName: p.displayName,
          phone: p.phone,
          email: p.email,
          createdAt: p.id ? state.landlords.byId[id]?.createdAt ?? new Date().toISOString() : new Date().toISOString(),
        }
        const exists = Boolean(state.landlords.byId[id])
        const byId = { ...state.landlords.byId, [id]: next }
        const allIds = exists ? state.landlords.allIds : [...state.landlords.allIds, id]
        commit({ ...state, landlords: { byId, allIds } })
      },
      importRecords(target, records) {
        const imported = importIntoState(state, target, records, commit)
        return { imported }
      },
    }),
    [state],
  )

  const value = useMemo(() => ({ state, actions }), [state, actions])
  return <AppStateContext.Provider value={value}>{props.children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}

function emptyTable<Id extends string, T extends { id: Id }>() {
  return { byId: {} as Record<Id, T>, allIds: [] as Id[] }
}

function importIntoState(
  current: AppState,
  target: ImportTarget,
  records: ImportRecord[],
  commit: (s: AppState) => void,
) {
  const now = new Date().toISOString()
  let next = current
  let imported = 0

  for (const r of records) {
    if (target === 'landlords') {
      const entity: Landlord = {
        id: (String(r.id ?? newId('ll')) as Landlord['id']),
        displayName: String(r.displayName ?? r.name ?? ''),
        phone: r.phone ? String(r.phone) : undefined,
        email: r.email ? String(r.email) : undefined,
        createdAt: now,
      }
      next = upsert(next, 'landlords', entity)
      imported++
      continue
    }

    if (target === 'tenants') {
      const entity: Tenant = {
        id: (String(r.id ?? newId('tn')) as Tenant['id']),
        displayName: String(r.displayName ?? r.name ?? ''),
        phone: r.phone ? String(r.phone) : undefined,
        email: r.email ? String(r.email) : undefined,
        createdAt: now,
      }
      next = upsert(next, 'tenants', entity)
      imported++
      continue
    }

    if (target === 'buildings') {
      const entity: Building = {
        id: (String(r.id ?? newId('bld')) as Building['id']),
        landlordId: String(r.landlordId ?? '') as Building['landlordId'],
        name: String(r.name ?? ''),
        address: String(r.address ?? ''),
        city: r.city ? String(r.city) : undefined,
        createdAt: now,
      }
      next = upsert(next, 'buildings', entity)
      imported++
      continue
    }

    if (target === 'units') {
      const statusRaw = String(r.status ?? 'vacant')
      const entity: Unit = {
        id: (String(r.id ?? newId('unt')) as Unit['id']),
        buildingId: String(r.buildingId ?? '') as Unit['buildingId'],
        unitNumber: String(r.unitNumber ?? r.number ?? ''),
        floor: r.floor != null ? Number(r.floor) : undefined,
        bedrooms: r.bedrooms != null ? Number(r.bedrooms) : undefined,
        bathrooms: r.bathrooms != null ? Number(r.bathrooms) : undefined,
        areaSqm: r.areaSqm != null ? Number(r.areaSqm) : undefined,
        status:
          statusRaw === 'occupied' || statusRaw === 'maintenance' || statusRaw === 'vacant'
            ? statusRaw
            : 'vacant',
        createdAt: now,
      }
      next = upsert(next, 'units', entity)
      imported++
      continue
    }

    // For now we skip contracts/maintenance/invoices imports until field normalization is more strict.
  }

  commit(next)
  return imported
}

function upsert<K extends ImportTarget>(
  state: AppState,
  key: K,
  entity: K extends 'landlords'
    ? Landlord
    : K extends 'tenants'
      ? Tenant
      : K extends 'buildings'
        ? Building
        : K extends 'units'
          ? Unit
          : K extends 'contracts'
            ? Contract
            : K extends 'maintenance'
              ? MaintenanceRequest
              : Invoice,
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = (state as any)[key] as { byId: Record<string, any>; allIds: string[] }
  const id = entity.id as string
  const exists = Boolean(table.byId[id])
  const byId = { ...table.byId, [id]: entity }
  const allIds = exists ? table.allIds : [...table.allIds, id]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { ...(state as any), [key]: { byId, allIds } } as AppState
}
