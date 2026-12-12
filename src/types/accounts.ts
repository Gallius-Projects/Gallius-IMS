import type { AccountLogs } from './accountLogs';

export interface AccountsFields {
  uuid: string;
  username: string;
  roleId: number | null;
  role: {
    id: number;
    role: string;
  };
  status: boolean;
  createdAt: Date;
  accountLogs: AccountLogs;
}

export type AccountFormData = {
  username: string;
  password: string;
  roleId: number | null;
  status: boolean;
};
