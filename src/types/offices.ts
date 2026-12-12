import type { AdminLogs } from './adminLogs';

export interface OfficesFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  adminLogs: AdminLogs;
}

export type OfficeFormData = Omit<OfficesFields, 'id' | 'createdAt' | 'adminLogs'>;
