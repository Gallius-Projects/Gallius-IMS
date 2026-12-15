import type { AdminLogs } from './adminLogs';

export interface LocationsFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: Date;
  adminLogs: AdminLogs;
}

export type LocationFormData = Omit<
  LocationsFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'adminLogs'
>;
