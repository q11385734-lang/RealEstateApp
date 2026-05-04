import type {
  BuildingId,
  ContractId,
  ID,
  InvoiceId,
  LandlordId,
  MaintenanceId,
  TenantId,
  UnitId,
} from './ids'

export type CurrencyCode = 'SAR' | 'AED' | 'KWD' | 'BHD' | 'QAR' | 'OMR' | 'USD' | 'EUR'

export interface Landlord {
  id: LandlordId
  displayName: string
  phone?: string
  email?: string
  createdAt: string // ISO
}

export interface Tenant {
  id: TenantId
  displayName: string
  phone?: string
  email?: string
  createdAt: string // ISO
}

export interface Building {
  id: BuildingId
  landlordId: LandlordId
  name: string
  address: string
  city?: string
  coordinates?: { lat: number; lng: number }
  createdAt: string // ISO
}

export type UnitStatus = 'vacant' | 'occupied' | 'maintenance'

export interface Unit {
  id: UnitId
  buildingId: BuildingId
  unitNumber: string
  floor?: number
  bedrooms?: number
  bathrooms?: number
  areaSqm?: number
  status: UnitStatus
  createdAt: string // ISO
}

export type ContractStatus = 'draft' | 'active' | 'ended' | 'cancelled'

export type BillingCycleMonths = 1 | 3 | 6 | 12

export interface Contract {
  id: ContractId
  unitId: UnitId
  tenantId: TenantId
  landlordId: LandlordId
  status: ContractStatus
  currency: CurrencyCode
  startDate: string // ISO date (yyyy-mm-dd)
  endDate: string // ISO date (yyyy-mm-dd)
  rentAmount: number // per cycle
  billingCycleMonths: BillingCycleMonths
  graceDays?: number
  createdAt: string // ISO
}

export type MaintenanceStatus = 'open' | 'in_progress' | 'done' | 'cancelled'
export type MaintenancePriority = 'low' | 'medium' | 'high'

export interface MaintenanceRequest {
  id: MaintenanceId
  buildingId: BuildingId
  unitId?: UnitId
  landlordId: LandlordId
  tenantId?: TenantId
  title: string
  description?: string
  status: MaintenanceStatus
  priority: MaintenancePriority
  cost: number
  requestedAt: string // ISO
  resolvedAt?: string // ISO
}

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'overdue' | 'void'
export type InvoiceType = 'rent' | 'maintenance' | 'other'

export interface InvoiceLineItem {
  id: ID
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Invoice {
  id: InvoiceId
  invoiceNumber: string
  type: InvoiceType
  status: InvoiceStatus
  currency: CurrencyCode
  buildingId: BuildingId
  unitId?: UnitId
  contractId?: ContractId
  landlordId: LandlordId
  tenantId?: TenantId
  issueDate: string // ISO date
  dueDate: string // ISO date
  lineItems: InvoiceLineItem[]
  subtotal: number
  total: number
  createdAt: string // ISO
}
