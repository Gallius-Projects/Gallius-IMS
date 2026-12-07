import type { InventoryAssets } from './assets';
import type { Accounts } from './accounts';

export interface InventoryLogs {
  id: number;
  activity: string;
  updatedItem: InventoryAssets;
  inventoryId: number;
  involvedUserUUID: string;
  involvedUser: Accounts;
  updatedAt: Date;
}

export type InventoryLogsFormData = Omit<
  InventoryLogs,
  'id' | 'updatedItem' | 'involvedUser' | 'updatedAt'
>;
