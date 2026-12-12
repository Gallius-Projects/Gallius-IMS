import type { AssetsFields } from './assets';
import type { AccountsFields } from './accounts';
import type { EmployeesFields } from './employees';

export interface InventoryLogs {
  id: number;
  actionCode: string;
  activity: string;
  updatedItem: AssetsFields;
  inventoryId: number;
  involvedUserUUID: string;
  involvedUser: AccountsFields & {
    employee: EmployeesFields;
  };
  updatedAt: Date;
}

export type InventoryLogsFormData = Omit<
  InventoryLogs,
  'id' | 'updatedItem' | 'involvedUser' | 'updatedAt'
>;
