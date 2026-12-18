import type { AccountLogs } from './accountLogs';

export interface RolesFields {
  id: number;
  role: string;
  allowGradingSystem: boolean;
  allowInventorySystemAccess: boolean;
  allowInventorySystemAttach: boolean;
  allowInventorySystemView: boolean;
  allowInventorySystemAdd: boolean;
  allowInventorySystemEdit: boolean;
  allowInventorySystemDelete: boolean;
  allowInventorySystemVoid: boolean;
  allowInventorySystemViewAuditTrail: boolean;
  allowRequestForPurchaseAccess: boolean;
  allowRequestForPurchaseAdd: boolean;
  allowRequestForPurchaseEdit: boolean;
  allowRequestForPurchaseDelete: boolean;
  allowRequestForPurchaseCancel: boolean;
  allowRequestForPurchasePost: boolean;
  allowRequestForPurchaseSendEmail: boolean;
  allowFixedAssetAccess: boolean;
  allowFixedAssetAdd: boolean;
  allowFixedAssetEdit: boolean;
  allowFixedAssetDelete: boolean;
  allowFixedAssetCancel: boolean;
  allowFixedAssetPost: boolean;
  allowFixedAssetSendEmail: boolean;
  allowUMAccess: boolean;
  allowUMAdd: boolean;
  allowUMEdit: boolean;
  allowUMDelete: boolean;
  allowLibrariesAccess: boolean;
  allowLibrariesAdd: boolean;
  allowLibrariesEdit: boolean;
  allowLibrariesDelete: boolean;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  accountLogs: AccountLogs;
}

export type RoleFormData = Omit<
  RolesFields,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'accountLogs'
>;
