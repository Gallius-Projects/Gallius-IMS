import type { AdminLogs } from './adminLogs';

export interface BrandsFields {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  adminLogs: AdminLogs;
}

export type BrandFormData = Omit<
  BrandsFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
