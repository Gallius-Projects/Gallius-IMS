import type { AdminLogs } from './adminLogs';

export interface CategoriesFields {
  id: number;
  name: string;
  abbreviation: string;
  quantity: number;
  createdAt: Date;
  adminLogs: AdminLogs;
}

export type CategoryFormData = Omit<CategoriesFields, 'id' | 'createdAt' | 'adminLogs'>;
