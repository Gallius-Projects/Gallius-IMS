import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from './pages/public/Login/LoginPage';
import { DashboardPage } from './pages/private/home/dashboard';
import { AssetsPage } from './pages/private/inventory/assets';
import { AssetDetailPage } from './pages/private/inventory/assets/AssetDetailPage';
import { TransactionsPage } from './pages/private/inventory/transactions';
import { useLibrariesContext } from './contexts/LibrariesContext';
import { useUserContext } from './contexts/UserContext';
import { CategoriesPage } from './pages/private/libraries/categories';
import { DepartmentsPage } from './pages/private/libraries/departments';
import { BrandsPage } from './pages/private/libraries/brands';
import { LocationsPage } from './pages/private/libraries/locations';
import { SuppliersPage } from './pages/private/libraries/suppliers';
import { OfficesPage } from './pages/private/libraries/offices';
import { EmployeesPage } from './pages/private/user-management/employees';
import { PositionsPage } from './pages/private/user-management/positions';
import { RolesPage } from './pages/private/user-management/roles';
import { AccountsPage } from './pages/private/user-management/accounts';

function App() {
  const { isAuthenticated, setIsAuthenticated, setUser } = useUserContext();

  const {
    fetchCategories,
    fetchBrands,
    fetchLocations,
    fetchSuppliers,
    fetchAccounts,
    fetchEmployees,
    fetchRoles,
    fetchDepartments,
    fetchPositions,
    fetchOffices,
    fetchAssets,
  } = useLibrariesContext();

  const handleLogin = () => {
    localStorage.setItem('ams_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
    localStorage.removeItem('ams_auth');
    setIsAuthenticated(false);
    setUser(null);
  };

  useEffect(() => {
    if (isAuthenticated) {
      const loadLibraries = async () => {
        try {
          await Promise.all([
            fetchCategories(),
            fetchBrands(),
            fetchLocations(),
            fetchSuppliers(),
            fetchAccounts(),
            fetchEmployees(),
            fetchRoles(),
            fetchDepartments(),
            fetchPositions(),
            fetchOffices(),
            fetchAssets(),
          ]);
        } catch (error) {
          console.error('Failed to load asset form libraries:', error);
        }
      };

      loadLibraries();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      const userData = localStorage.getItem('user_info');

      let jsonParseData = null;
      if (userData) {
        jsonParseData = JSON.parse(userData) || null;
      }

      setUser(jsonParseData);
    } else {
      setUser(null);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <AuthLayout>
              <LoginPage onLogin={handleLogin} />
            </AuthLayout>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout onLogout={handleLogout} />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="assets" element={<AssetsPage />} />
        <Route path="assets/:id" element={<AssetDetailPage />} />
        <Route path="transactions" element={<TransactionsPage />} />

        <Route path="/libraries/departments" element={<DepartmentsPage />} />
        <Route path="/libraries/categories" element={<CategoriesPage />} />
        <Route path="/libraries/brands" element={<BrandsPage />} />
        <Route path="/libraries/locations" element={<LocationsPage />} />
        <Route path="/libraries/suppliers" element={<SuppliersPage />} />
        <Route path="/libraries/offices" element={<OfficesPage />} />
        <Route path="/um/accounts" element={<AccountsPage />} />
        <Route path="/um/employees" element={<EmployeesPage />} />
        <Route path="/um/positions" element={<PositionsPage />} />
        <Route path="/um/roles" element={<RolesPage />} />
      </Route>
      <Route path="/login" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
