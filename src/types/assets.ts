import type { InventoryLogs } from './inventoryLogs';

interface Employees {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  middleName: string;
  suffix: string;
  officeId: number | null;
  office: {
    name: string;
  };
  departmentId: number | null;
  department: {
    name: string;
  };
  positionId: number | null;
  position: {
    name: string;
  };
  status: boolean;
  accounts: {
    uuid: string;
  };
}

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
  assignedEmp?: Employees | null;
  deployedById?: number | null;
  deployedBy?: Employees | null;
  warrantyExpiry: Date | null;
  updatedBy: string;
  description: string | null;
  remarks: string | null;
  createdAt: Date;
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
  | 'updatedBy'
  | 'inventoryLogs'
>;
