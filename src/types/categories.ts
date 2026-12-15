import type { AdminLogs } from './adminLogs';

export interface CategoriesFields {
  id: number;
  name: string;
  abbreviation: string;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  adminLogs: AdminLogs;
}

export type CategoryFormData = Omit<
  CategoriesFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
