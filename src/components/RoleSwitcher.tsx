import type { Role } from '../types/rbac'
import { roleLabels } from '../types/rbac'
import { useRole } from '../context/RoleContext'
import { useAppState } from '../context/AppStateContext'
import type { LandlordId, TenantId } from '../types/ids'

const roles: Role[] = ['admin', 'employee', 'owner', 'tenant']

export function RoleSwitcher() {
  const { role, session, setRole, setActingLandlordId, setActingTenantId } = useRole()
  const { state } = useAppState()

  const landlords = state.landlords.allIds.map((id) => state.landlords.byId[id])
  const tenants = state.tenants.allIds.map((id) => state.tenants.byId[id])

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-slate-600">Role</span>
      <select
        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm shadow-sm"
        value={role}
        onChange={(e) => setRole(e.target.value as Role)}
      >
        {roles.map((r) => (
          <option key={r} value={r}>
            {roleLabels[r]}
          </option>
        ))}
      </select>

      {role === 'owner' ? (
        <select
          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm shadow-sm"
          value={session.actingLandlordId ?? ''}
          onChange={(e) => setActingLandlordId((e.target.value || undefined) as LandlordId | undefined)}
        >
          <option value="">Owner…</option>
          {landlords.map((l) => (
            <option key={l.id} value={l.id}>
              {l.displayName}
            </option>
          ))}
        </select>
      ) : null}

      {role === 'tenant' ? (
        <select
          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-sm shadow-sm"
          value={session.actingTenantId ?? ''}
          onChange={(e) => setActingTenantId((e.target.value || undefined) as TenantId | undefined)}
        >
          <option value="">Tenant…</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.displayName}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  )
}
