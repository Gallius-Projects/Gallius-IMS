'use client';

import { createContext, useContext, useState } from 'react';
import type { Categories } from '../types/categories';
import type { Brands } from '../types/brands';
import type { Locations } from '../types/locations';
import type { Suppliers } from '../types/suppliers';
import type { Offices } from '../types/offices';
import type { Employees } from '../types/employees';
import type { Departments } from '../types/departments';
import type { Positions } from '../types/positions';
import type { Roles } from '../types/roles';
import axiosInstance from '../utils/axiosInstance';
import type { Accounts } from '../types/accounts';
import type { InventoryAssets } from '../types/assets';

const LibrariesContext = createContext<{
  assets: InventoryAssets[];
  setAssets: React.Dispatch<React.SetStateAction<InventoryAssets[]>>;
  categories: Categories[];
  setCategories: React.Dispatch<React.SetStateAction<Categories[]>>;
  brands: Brands[];
  setBrands: React.Dispatch<React.SetStateAction<Brands[]>>;
  locations: Locations[];
  setLocations: React.Dispatch<React.SetStateAction<Locations[]>>;
  suppliers: Suppliers[];
  setSuppliers: React.Dispatch<React.SetStateAction<Suppliers[]>>;
  offices: Offices[];
  setOffices: React.Dispatch<React.SetStateAction<Offices[]>>;
  accounts: Accounts[];
  setAccounts: React.Dispatch<React.SetStateAction<Accounts[]>>;
  employees: Employees[];
  setEmployees: React.Dispatch<React.SetStateAction<Employees[]>>;
  departments: Departments[];
  setDepartments: React.Dispatch<React.SetStateAction<Departments[]>>;
  positions: Positions[];
  setPositions: React.Dispatch<React.SetStateAction<Positions[]>>;
  roles: Roles[];
  setRoles: React.Dispatch<React.SetStateAction<Roles[]>>;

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
  const [assets, setAssets] = useState<InventoryAssets[]>([]);
  const [categories, setCategories] = useState<Categories[]>([]);
  const [brands, setBrands] = useState<Brands[]>([]);
  const [locations, setLocations] = useState<Locations[]>([]);
  const [suppliers, setSuppliers] = useState<Suppliers[]>([]);
  const [offices, setOffices] = useState<Offices[]>([]);
  const [employees, setEmployees] = useState<Employees[]>([]);
  const [accounts, setAccounts] = useState<Accounts[]>([]);
  const [departments, setDepartments] = useState<Departments[]>([]);
  const [positions, setPositions] = useState<Positions[]>([]);
  const [roles, setRoles] = useState<Roles[]>([]);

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
    fetchLibrary<Categories>('/libraries/getAllCategories', setCategories);

  const fetchBrands = () => fetchLibrary<Brands>('/libraries/getAllBrands', setBrands);

  const fetchLocations = () => fetchLibrary<Locations>('/libraries/getAllLocations', setLocations);

  const fetchSuppliers = () => fetchLibrary<Suppliers>('/libraries/getAllSuppliers', setSuppliers);

  const fetchOffices = () => fetchLibrary<Offices>('/libraries/getAllOffices', setOffices);

  const fetchDepartments = () =>
    fetchLibrary<Departments>('/libraries/getAllDepartments', setDepartments);

  const fetchPositions = () => fetchLibrary<Positions>('/positions/getAllPositions', setPositions);

  const fetchEmployees = () => fetchLibrary<Employees>('/employees/getAllEmployees', setEmployees);

  const fetchAccounts = () => fetchLibrary<Accounts>('/accounts/getAllAccounts', setAccounts);

  const fetchRoles = () => fetchLibrary<Roles>('/roles/getAllRoles', setRoles);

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
