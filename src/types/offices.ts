import type { AdminLogs } from './adminLogs';

export interface OfficesFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  adminLogs: AdminLogs;
}

export type OfficeFormData = Omit<
  OfficesFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
