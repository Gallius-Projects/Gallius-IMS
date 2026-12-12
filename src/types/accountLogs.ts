import type { Accounts } from './accounts';
import type { Departments } from './departments';
import type { Employees } from './employees';
import type { Positions } from './positions';
import type { Roles } from './roles';

export interface AccountLogs {
  id: number;
  activity: string;
  updatedPositionId: number;
  updatedPosition: Positions;
  updatedDepartmentId: number;
  updatedDepartment: Departments;
  updatedEmployeeId: number;
  updatedEmployee: Employees;
  updatedAccountUuid: string;
  updatedAccount: Accounts;
  updatedRoleId: number;
  updatedRole: Roles;
  involvedUserUUID: string;
  involvedUser: Accounts;
  updatedAt: Date;
}
