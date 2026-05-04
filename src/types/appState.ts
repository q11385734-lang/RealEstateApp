import type {
  Building,
  Contract,
  Invoice,
  Landlord,
  MaintenanceRequest,
  Tenant,
  Unit,
} from './entities'
import type {
  BuildingId,
  ContractId,
  InvoiceId,
  LandlordId,
  MaintenanceId,
  TenantId,
  UnitId,
} from './ids'

export interface EntityTable<Id extends string, T extends { id: Id }> {
  byId: Record<Id, T>
  allIds: Id[]
}

export interface AppState {
  version: 1
  landlords: EntityTable<LandlordId, Landlord>
  tenants: EntityTable<TenantId, Tenant>
  buildings: EntityTable<BuildingId, Building>
  units: EntityTable<UnitId, Unit>
  contracts: EntityTable<ContractId, Contract>
  maintenance: EntityTable<MaintenanceId, MaintenanceRequest>
  invoices: EntityTable<InvoiceId, Invoice>
}

export type ImportTarget = keyof Pick<
  AppState,
  'landlords' | 'tenants' | 'buildings' | 'units' | 'contracts' | 'maintenance' | 'invoices'
>
