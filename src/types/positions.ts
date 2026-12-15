import type { AdminLogs } from './adminLogs';
import type { DepartmentsFields } from './departments';

export interface PositionsFields {
  id: number;
  name: string;
  departmentId: number;
  department: DepartmentsFields;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: Date;
  adminLogs: AdminLogs;
}

export type PositionFormData = Omit<
  PositionsFields,
  'id' | 'department' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
