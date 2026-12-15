import type { AccountLogs } from './accountLogs';
import type { EmployeesFields } from './employees';
import type { RolesFields } from './roles';

export interface AccountsFields {
  uuid: string;
  username: string;
  roleId: number | null;
  role: RolesFields;
  employeeId: number | null;
  employee: EmployeesFields;
  status: boolean;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  accountLogs: AccountLogs;
}

export type AccountFormData = Omit<
  AccountsFields & { password?: string },
  'uuid' | 'role' | 'employee' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'accountLogs'
>;
