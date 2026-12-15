import type { EmployeesFields } from './employees';
import type { InventoryLogs } from './inventoryLogs';

export interface AssetsFields {
  id: number;
  name: string;
  oldAssetTag: string;
  newAssetTag: string;
  serialNumber: string;
  hostname: string;
  status: string;
  categoryId: number | null;
  category: { id: number; name: string; abbreviation: string } | null;
  brandId: number | null;
  brand: { id: number; name: string } | null;
  locationId: number | null;
  location: { id: number; name: string; abbreviation: string } | null;
  officeId: number | null;
  office: { id: number; name: string; abbreviation: string } | null;
  supplierId: number | null;
  supplier: { id: number; name: string } | null;
  invoiceNo?: string;
  dateDeployed?: Date | null;
  datePurchased?: Date | null;
  purchasePrice: number | null;
  assetCondition?: string;
  isNew?: boolean;
  assignedTo?: number | null;
  assignedEmp?: EmployeesFields | null;
  deployedById?: number | null;
  deployedBy?: EmployeesFields | null;
  warrantyExpiry: Date | null;
  description: string | null;
  remarks: string | null;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  inventoryLogs: InventoryLogs;
}

export type AssetFormData = Omit<
  AssetsFields,
  | 'id'
  | 'category'
  | 'brand'
  | 'location'
  | 'office'
  | 'supplier'
  | 'assignedEmp'
  | 'deployedBy'
  | 'createdAt'
  | 'updatedAt'
  | 'updatedBy'
  | 'inventoryLogs'
>;
