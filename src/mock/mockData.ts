import type { AppState, EntityTable } from '../types/appState'
import type {
  Building,
  Contract,
  Invoice,
  Landlord,
  MaintenanceRequest,
  Tenant,
  Unit,
} from '../types/entities'
import type {
  BuildingId,
  ContractId,
  InvoiceId,
  LandlordId,
  MaintenanceId,
  TenantId,
  UnitId,
} from '../types/ids'

function table<Id extends string, T extends { id: Id }>(items: T[]): EntityTable<Id, T> {
  const byId = Object.fromEntries(items.map((i) => [i.id, i])) as Record<Id, T>
  const allIds = items.map((i) => i.id)
  return { byId, allIds }
}

const nowIso = new Date().toISOString()

const landlord1: Landlord = {
  id: 'll_1' as LandlordId,
  displayName: 'Al Noor Properties',
  phone: '+966500000001',
  email: 'owner@alnoor.example',
  createdAt: nowIso,
}

const tenant1: Tenant = {
  id: 'tn_1' as TenantId,
  displayName: 'Ahmed Ali',
  phone: '+966500000101',
  email: 'ahmed@example',
  createdAt: nowIso,
}

const tenant2: Tenant = {
  id: 'tn_2' as TenantId,
  displayName: 'Sara Hassan',
  phone: '+966500000102',
  email: 'sara@example',
  createdAt: nowIso,
}

const building1: Building = {
  id: 'bld_1' as BuildingId,
  landlordId: landlord1.id,
  name: 'Al Noor Tower',
  address: 'King Fahd Rd, Riyadh',
  city: 'Riyadh',
  coordinates: { lat: 24.7136, lng: 46.6753 },
  createdAt: nowIso,
}

const unitA101: Unit = {
  id: 'unt_1' as UnitId,
  buildingId: building1.id,
  unitNumber: 'A-101',
  floor: 1,
  bedrooms: 2,
  bathrooms: 2,
  areaSqm: 110,
  status: 'occupied',
  createdAt: nowIso,
}

const unitB120: Unit = {
  id: 'unt_2' as UnitId,
  buildingId: building1.id,
  unitNumber: 'B-120',
  floor: 12,
  bedrooms: 1,
  bathrooms: 1,
  areaSqm: 70,
  status: 'vacant',
  createdAt: nowIso,
}

const contract1: Contract = {
  id: 'ctr_1' as ContractId,
  unitId: unitA101.id,
  tenantId: tenant1.id,
  landlordId: landlord1.id,
  status: 'active',
  currency: 'SAR',
  startDate: '2026-01-01',
  endDate: '2027-01-01',
  rentAmount: 24000,
  billingCycleMonths: 3,
  graceDays: 3,
  createdAt: nowIso,
}

const contract2: Contract = {
  id: 'ctr_2' as ContractId,
  unitId: unitB120.id,
  tenantId: tenant2.id,
  landlordId: landlord1.id,
  status: 'draft',
  currency: 'SAR',
  startDate: '2026-05-01',
  endDate: '2027-05-01',
  rentAmount: 12000,
  billingCycleMonths: 1,
  graceDays: 5,
  createdAt: nowIso,
}

const maintenance1: MaintenanceRequest = {
  id: 'mnt_1' as MaintenanceId,
  buildingId: building1.id,
  unitId: unitA101.id,
  landlordId: landlord1.id,
  tenantId: tenant1.id,
  title: 'AC filter replacement',
  description: 'Replace air conditioner filter and check cooling.',
  status: 'done',
  priority: 'medium',
  cost: 350,
  requestedAt: '2026-03-10T10:00:00.000Z',
  resolvedAt: '2026-03-11T12:30:00.000Z',
}

const invoice1: Invoice = {
  id: 'inv_1' as InvoiceId,
  invoiceNumber: 'INV-2026-0001',
  type: 'rent',
  status: 'issued',
  currency: 'SAR',
  buildingId: building1.id,
  unitId: unitA101.id,
  contractId: contract1.id,
  landlordId: landlord1.id,
  tenantId: tenant1.id,
  issueDate: '2026-04-01',
  dueDate: '2026-04-01',
  lineItems: [
    { id: 'li_1', description: 'Rent (Quarterly)', quantity: 1, unitPrice: 24000, total: 24000 },
  ],
  subtotal: 24000,
  total: 24000,
  createdAt: nowIso,
}

export const mockAppState: AppState = {
  version: 1,
  landlords: table<LandlordId, Landlord>([landlord1]),
  tenants: table<TenantId, Tenant>([tenant1, tenant2]),
  buildings: table<BuildingId, Building>([building1]),
  units: table<UnitId, Unit>([unitA101, unitB120]),
  contracts: table<ContractId, Contract>([contract1, contract2]),
  maintenance: table<MaintenanceId, MaintenanceRequest>([maintenance1]),
  invoices: table<InvoiceId, Invoice>([invoice1]),
}
