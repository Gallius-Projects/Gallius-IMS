import type { AdminLogs } from './adminLogs';

export interface DepartmentsFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  adminLogs: AdminLogs;
}

export type DepartmentFormData = Omit<
  DepartmentsFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
