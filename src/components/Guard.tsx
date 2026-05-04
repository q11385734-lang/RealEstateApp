import type { Permission } from '../types/rbac'
import { hasPermission } from '../types/rbac'
import { useRole } from '../context/RoleContext'
import type { ReactNode } from 'react'

export function Guard(props: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  const { role } = useRole()
  if (hasPermission(role, props.permission)) return <>{props.children}</>
  return <>{props.fallback ?? null}</>
}
