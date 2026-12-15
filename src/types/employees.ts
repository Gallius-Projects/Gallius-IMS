import type { AccountLogs } from './accountLogs';
import type { AccountsFields } from './accounts';

export interface EmployeesFields {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  middleName: string;
  suffix: string;
  officeId: number | null;
  office: {
    name: string;
  };
  departmentId: number | null;
  department: {
    name: string;
  };
  positionId: number | null;
  position: {
    name: string;
  };
  status: boolean;
  accounts: AccountsFields;
  createdAt: Date;
  updatedAt: Date;
  updatedBy: string;
  accountLogs: AccountLogs;
}

export type EmployeeFormData = Omit<
  EmployeesFields,
  | 'id'
  | 'accounts'
  | 'office'
  | 'department'
  | 'position'
  | 'createdAt'
  | 'updatedAt'
  | 'updatedBy'
  | 'accountLogs'
>;
