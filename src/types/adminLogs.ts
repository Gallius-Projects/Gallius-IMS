import type { Accounts } from './accounts';
import type { Brands } from './brands';
import type { Categories } from './categories';
import type { Employees } from './employees';
import type { Locations } from './locations';
import type { Offices } from './offices';
import type { Suppliers } from './suppliers';

export interface AdminLogs {
  id: number;
  activity: string;
  updatedOfficeId: number;
  updatedOffice: Offices;
  updatedCategoryId: number;
  updatedCategory: Categories;
  updatedBrandId: number;
  updatedBrand: Brands;
  updatedSupplierId: number;
  updatedSupplier: Suppliers;
  updatedLocationId: number;
  updatedLocation: Locations;
  involvedUserUUID: string;
  involvedUser: Accounts;
  updatedAt: Date;
  employees: Employees;
  employeesId: number;
}
