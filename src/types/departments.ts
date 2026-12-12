import type { AdminLogs } from './adminLogs';

export interface DepartmentsFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  adminLogs: AdminLogs;
}

export type DepartmentFormData = Omit<DepartmentsFields, 'id' | 'createdAt' | 'adminLogs'>;
