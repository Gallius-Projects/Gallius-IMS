import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Filter, X } from 'lucide-react';
import type { EmployeesFields } from '../../../../types/employees';
import { StatusBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useUserContext } from '../../../../contexts/UserContext';
import AddEmployeeModal from '../../../../components/modals/user-management/employees/add-employee-modal';
import EditEmployeeModal from '../../../../components/modals/user-management/employees/edit-employee-modal';
import dayjs from 'dayjs';
import axiosInstance from '../../../../utils/axiosInstance';
import EmployeesFilterModal from '../../../../components/modals/user-management/employees/employees-filter-modal';

export function EmployeesPage() {
  const { user, isAuthenticated } = useUserContext();

  const [employees, setEmployees] = useState<EmployeesFields>([]);
  const [search, setSearch] = useState('');

  const [openFilter, setOpenFilter] = useState(false);

  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [positionFilter, setPositionFilter] = useState('all');
  const [officeFilter, setOfficeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [page, setPage] = useState(1);
  const [editingEmployee, setEditingEmployee] = useState<EmployeesFields | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingEmployee(null);
    setAddModalOpen(true);
  };

  const handleEdit = (employee: EmployeesFields) => {
    setEditingEmployee(employee);
    setEditModalOpen(true);
  };

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/employees/getAllEmployees', {
        params: {
          search,
          departmentId: departmentFilter,
          positionId: positionFilter,
          officeId: officeFilter,
          status: statusFilter,
        },
      });

      setEmployees(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch Employees error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, departmentFilter, positionFilter, officeFilter, statusFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchEmployees();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchEmployees, isAuthenticated]);

  const columns: Column<EmployeesFields>[] = [
    {
      key: 'employeeId',
      header: 'Employee Id',
      render: (employee) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {employee.employeeId}
          </p>
        </div>
      ),
    },
    {
      key: 'firstName',
      header: 'Employee Name',
      render: (employee) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {employee.firstName}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {employee.lastName}
          </p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (employee) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {employee?.department?.name}
        </span>
      ),
    },
    {
      key: 'position',
      header: 'Position',
      render: (employee) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {employee?.position?.name}
        </span>
      ),
    },
    {
      key: 'office',
      header: 'Office',
      render: (employee) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {employee?.office?.name}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (employee) => <StatusBadge status={employee.status} size="sm" />,
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (employee) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(employee.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (employee) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {employee?.updatedAt
              ? dayjs(employee?.updatedAt).format('YYYY-MM-DD HH:mm:ss A')
              : '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center',
      render: (employee) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowUMEdit && (
            <button
              onClick={() => handleEdit(employee)}
              title="Edit Employee"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowUMDelete && (
            <button
              onClick={() => setDeleteConfirmId(employee.id)}
              title="Delete Employee"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{employees.length} total employees registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex w-full flex-wrap items-center justify-end gap-4">
          {(departmentFilter !== 'all' ||
            positionFilter !== 'all' ||
            officeFilter !== 'all' ||
            statusFilter !== 'all') && (
            <button
              onClick={() => {
                setDepartmentFilter('all');
                setPositionFilter('all');
                setOfficeFilter('all');
                setStatusFilter('all');
              }}
              className="h-full cursor-pointer"
            >
              <div className="flex w-full items-center justify-center gap-1">
                <X className="h-3 w-3 text-slate-400" />
                <span className="text-[10px]">Clear Filter</span>
              </div>
            </button>
          )}
          <button onClick={() => setOpenFilter(true)} className="btn-primary shrink-0 bg-amber-200">
            <Filter className="h-3.5 w-3.5" />
            Open Filter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="Employees"
          columns={columns}
          data={employees}
          keyExtractor={(employee) => employee.id}
          emptyMessage="No employees found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      <Modal
        isOpen={openFilter}
        onClose={() => setOpenFilter(false)}
        title="Employee Filter"
        size="sm"
        scrollUp={scrollUp}
      >
        <EmployeesFilterModal
          isLoading={isLoading}
          handleClose={() => setOpenFilter(false)}
          handleSet={(e: {
            searchTerm: string;
            selectedDepartment: string;
            selectedPosition: string;
            selectedOffice: string;
            selectedStatus: string;
          }) => {
            setSearch(e.searchTerm);
            setDepartmentFilter(e.selectedDepartment);
            setPositionFilter(e.selectedPosition);
            setOfficeFilter(e.selectedOffice);
            setStatusFilter(e.selectedStatus);

            setPage(1);
          }}
        />
      </Modal>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Employee"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddEmployeeModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchEmployees}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Employee"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditEmployeeModal
          initialData={editingEmployee}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchEmployees}
          handleClose={() => setEditModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Delete"
        size="sm"
        scrollUp={scrollUp}
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {employees.find((a) => a.id === deleteConfirmId)?.firstName}
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-ghost">
              Cancel
            </button>
            <button className="btn-danger">
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
