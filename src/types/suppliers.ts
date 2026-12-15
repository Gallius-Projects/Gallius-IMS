import type { AdminLogs } from './adminLogs';

export interface SuppliersFields {
  id: number;
  name: string;
  contactPerson: string;
  contactNumber: string;
  email: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  adminLogs: AdminLogs;
}

export type SupplierFormData = Omit<
  SuppliersFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
