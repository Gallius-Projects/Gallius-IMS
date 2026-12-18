'use client';

import { createContext, useContext, useState } from 'react';
import type { CategoriesFields } from '../types/categories';
import type { BrandsFields } from '../types/brands';
import type { LocationsFields } from '../types/locations';
import type { SuppliersFields } from '../types/suppliers';
import type { OfficesFields } from '../types/offices';
import type { EmployeesFields } from '../types/employees';
import type { DepartmentsFields } from '../types/departments';
import type { PositionsFields } from '../types/positions';
import type { RolesFields } from '../types/roles';
import type { AccountsFields } from '../types/accounts';
import type { AssetsFields } from '../types/assets';
import axiosInstance from '../utils/axiosInstance';

const LibrariesContext = createContext<{
  assets: AssetsFields[];
  setAssets: React.Dispatch<React.SetStateAction<AssetsFields[]>>;
  categories: CategoriesFields[];
  setCategories: React.Dispatch<React.SetStateAction<CategoriesFields[]>>;
  brands: BrandsFields[];
  setBrands: React.Dispatch<React.SetStateAction<BrandsFields[]>>;
  locations: LocationsFields[];
  setLocations: React.Dispatch<React.SetStateAction<LocationsFields[]>>;
  suppliers: SuppliersFields[];
  setSuppliers: React.Dispatch<React.SetStateAction<SuppliersFields[]>>;
  offices: OfficesFields[];
  setOffices: React.Dispatch<React.SetStateAction<OfficesFields[]>>;
  accounts: AccountsFields[];
  setAccounts: React.Dispatch<React.SetStateAction<AccountsFields[]>>;
  employees: EmployeesFields[];
  setEmployees: React.Dispatch<React.SetStateAction<EmployeesFields[]>>;
  departments: DepartmentsFields[];
  setDepartments: React.Dispatch<React.SetStateAction<DepartmentsFields[]>>;
  positions: PositionsFields[];
  setPositions: React.Dispatch<React.SetStateAction<PositionsFields[]>>;
  roles: RolesFields[];
  setRoles: React.Dispatch<React.SetStateAction<RolesFields[]>>;

  fetchCategories: () => Promise<void>;
  fetchBrands: () => Promise<void>;
  fetchLocations: () => Promise<void>;
  fetchSuppliers: () => Promise<void>;
  fetchOffices: () => Promise<void>;
  fetchAccounts: () => Promise<void>;
  fetchEmployees: () => Promise<void>;
  fetchDepartments: () => Promise<void>;
  fetchPositions: () => Promise<void>;
  fetchRoles: () => Promise<void>;
  fetchAssets: () => Promise<void>;
} | null>(null);

export const LibrariesProvider = ({ children }: { children: React.ReactNode }) => {
  const [assets, setAssets] = useState<AssetsFields[]>([]);
  const [categories, setCategories] = useState<CategoriesFields[]>([]);
  const [brands, setBrands] = useState<BrandsFields[]>([]);
  const [locations, setLocations] = useState<LocationsFields[]>([]);
  const [suppliers, setSuppliers] = useState<SuppliersFields[]>([]);
  const [offices, setOffices] = useState<OfficesFields[]>([]);
  const [employees, setEmployees] = useState<EmployeesFields[]>([]);
  const [accounts, setAccounts] = useState<AccountsFields[]>([]);
  const [departments, setDepartments] = useState<DepartmentsFields[]>([]);
  const [positions, setPositions] = useState<PositionsFields[]>([]);
  const [roles, setRoles] = useState<RolesFields[]>([]);

  // Generic fetch handler
  const fetchLibrary = async <T,>(
    endpoint: string,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ): Promise<void> => {
    try {
      const response = await axiosInstance.get(endpoint);
      setter(response.data);
    } catch (error) {
      console.error(`Failed to fetch ${endpoint}:`, error);
      throw error;
    }
  };

  // Individual fetch functions
  const fetchCategories = () =>
    fetchLibrary<CategoriesFields>('/libraries/getAllCategories', setCategories);

  const fetchBrands = () => fetchLibrary<BrandsFields>('/libraries/getAllBrands', setBrands);

  const fetchLocations = () =>
    fetchLibrary<LocationsFields>('/libraries/getAllLocations', setLocations);

  const fetchSuppliers = () =>
    fetchLibrary<SuppliersFields>('/libraries/getAllSuppliers', setSuppliers);

  const fetchOffices = () => fetchLibrary<OfficesFields>('/libraries/getAllOffices', setOffices);

  const fetchDepartments = () =>
    fetchLibrary<DepartmentsFields>('/libraries/getAllDepartments', setDepartments);

  const fetchPositions = () =>
    fetchLibrary<PositionsFields>('/positions/getAllPositions', setPositions);

  const fetchEmployees = () =>
    fetchLibrary<EmployeesFields>('/employees/getAllEmployees', setEmployees);

  const fetchAccounts = () => fetchLibrary<AccountsFields>('/accounts/getAllAccounts', setAccounts);

  const fetchRoles = () => fetchLibrary<RolesFields>('/roles/getAllRoles', setRoles);

  const fetchAssets = async () => {
    try {
      const response = await axiosInstance.get('/assets/getAllAssets');

      setAssets(response?.data?.data);
    } catch (error) {
      console.error(`Failed to fetch /assets/getAllAssets:`, error);
      throw error;
    }
  };

  return (
    <LibrariesContext.Provider
      value={{
        assets,
        setAssets,
        categories,
        setCategories,
        brands,
        setBrands,
        locations,
        setLocations,
        suppliers,
        setSuppliers,
        offices,
        setOffices,
        accounts,
        setAccounts,
        employees,
        setEmployees,
        departments,
        setDepartments,
        positions,
        setPositions,
        roles,
        setRoles,

        fetchCategories,
        fetchBrands,
        fetchLocations,
        fetchSuppliers,
        fetchEmployees,
        fetchAccounts,
        fetchAssets,

        fetchRoles,
        fetchDepartments,
        fetchPositions,
        fetchOffices,
      }}
    >
      {children}
    </LibrariesContext.Provider>
  );
};

// Custom hook
export const useLibrariesContext = () => {
  const context = useContext(LibrariesContext);

  if (!context) {
    throw new Error('useLibrariesContext must be used within UserProvider');
  }

  return context;
};
