export type Role = 'admin' | 'employee' | 'owner' | 'tenant'

export type Permission =
  | 'system.manage'
  | 'buildings.read'
  | 'buildings.write'
  | 'units.read'
  | 'units.write'
  | 'landlords.read'
  | 'landlords.write'
  | 'tenants.read'
  | 'tenants.write'
  | 'contracts.read'
  | 'contracts.write'
  | 'maintenance.read'
  | 'maintenance.write'
  | 'invoices.read'
  | 'invoices.write'
  | 'reports.read'

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  employee: 'Employee',
  owner: 'Owner',
  tenant: 'Tenant',
}

export const rolePermissions: Record<Role, ReadonlySet<Permission>> = {
  admin: new Set<Permission>([
    'system.manage',
    'buildings.read',
    'buildings.write',
    'units.read',
    'units.write',
    'landlords.read',
    'landlords.write',
    'tenants.read',
    'tenants.write',
    'contracts.read',
    'contracts.write',
    'maintenance.read',
    'maintenance.write',
    'invoices.read',
    'invoices.write',
    'reports.read',
  ]),
  employee: new Set<Permission>([
    'buildings.read',
    'buildings.write',
    'units.read',
    'units.write',
    'landlords.read',
    'landlords.write',
    'tenants.read',
    'tenants.write',
    'contracts.read',
    'contracts.write',
    'maintenance.read',
    'maintenance.write',
    'invoices.read',
    'invoices.write',
    'reports.read',
  ]),
  owner: new Set<Permission>([
    'buildings.read',
    'units.read',
    'contracts.read',
    'maintenance.read',
    'invoices.read',
    'reports.read',
  ]),
  tenant: new Set<Permission>(['contracts.read', 'invoices.read']),
}

export function hasPermission(role: Role, permission: Permission) {
  return rolePermissions[role].has(permission)
}
