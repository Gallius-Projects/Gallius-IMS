import type { AdminLogs } from './adminLogs';

export interface LocationsFields {
  id: number;
  name: string;
  abbreviation: string;
  createdAt: Date;
  adminLogs: AdminLogs;
}

export type LocationFormData = Omit<LocationsFields, 'id' | 'createdAt' | 'adminLogs'>;
