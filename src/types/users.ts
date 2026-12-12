import type { AccountLogs } from './accountLogs';

export interface UsersFields {
  id: string;
  username: string;
  role: string;
  createdAt: Date;
  accountLogs: AccountLogs;
}

export type UsersFormData = Omit<UsersFields, 'id' | 'createdAt' | 'accountLogs'>;
