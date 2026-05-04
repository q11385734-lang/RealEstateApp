/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { LandlordId, TenantId } from '../types/ids'
import type { Role } from '../types/rbac'
import { readJson, writeJson } from '../services/storage'

const STORAGE_KEY = 'repm.session.v1'

export interface SessionState {
  role: Role
  actingLandlordId?: LandlordId
  actingTenantId?: TenantId
}

interface RoleContextValue {
  session: SessionState
  role: Role
  setRole: (role: Role) => void
  setActingLandlordId: (id: LandlordId | undefined) => void
  setActingTenantId: (id: TenantId | undefined) => void
}

const RoleContext = createContext<RoleContextValue | null>(null)

export function RoleProvider(props: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionState>(() => readJson<SessionState>(STORAGE_KEY) ?? { role: 'admin' })

  const commit = useCallback((next: SessionState) => {
    setSession(next)
    writeJson(STORAGE_KEY, next)
  }, [])

  const setRole = useCallback((role: Role) => commit({ ...session, role }), [commit, session])
  const setActingLandlordId = useCallback(
    (actingLandlordId: LandlordId | undefined) => commit({ ...session, actingLandlordId }),
    [commit, session],
  )
  const setActingTenantId = useCallback(
    (actingTenantId: TenantId | undefined) => commit({ ...session, actingTenantId }),
    [commit, session],
  )

  const value = useMemo(
    () => ({
      session,
      role: session.role,
      setRole,
      setActingLandlordId,
      setActingTenantId,
    }),
    [session, setActingLandlordId, setActingTenantId, setRole],
  )
  return <RoleContext.Provider value={value}>{props.children}</RoleContext.Provider>
}

export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) throw new Error('useRole must be used within RoleProvider')
  return ctx
}
