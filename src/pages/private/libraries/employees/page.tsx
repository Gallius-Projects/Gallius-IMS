import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Asset } from '../../../../types/asset';
import { StatusBadge, ConditionBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import { AssetForm } from '../../../../components/AssetForm';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';
import type { Employees } from '../../../../types/employees';

const PAGE_SIZE = 10;

export function EmployeesPage() {
  const navigate = useNavigate();

  const { user, isAuthenticated } = useUserContext();
  const { categories } = useLibrariesContext();

  // Data states
  const [employees, setEmployees] = useState<Employees[]>([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [IsLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch Departments callback
  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/employees', {
        params: { search },
      });

      setEmployees(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch employees error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchEmployees();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchEmployees, isAuthenticated]);

  const totalPages = Math.ceil(employees.length / PAGE_SIZE);
  const paged = employees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const employeesColumns: Column<Employees>[] = [
    {
      key: 'firstName',
      header: 'Name',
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
          {employee.department.name}
        </span>
      ),
    },
    {
      key: 'position',
      header: 'Position',
      render: (employee) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {employee.position.name}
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
      render: (employee) => <ConditionBadge condition={employee.createdAt} size="sm" />,
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (employee) => <ConditionBadge condition={employee.updatedAt} size="sm" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center',
      render: (asset) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => navigate(`/assets/${asset.id}`)}
            title="View details"
            className="table-action-btn cursor-pointer"
          >
            <Eye size={14} />
          </button>

          <button
            onClick={() => handleEdit(asset)}
            title="Edit asset"
            className="table-action-btn cursor-pointer"
          >
            <Pencil size={14} />
          </button>

          <button
            onClick={() => setDeleteConfirmId(asset.id)}
            title="Delete asset"
            className="table-action-btn delete cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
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
        <button
          // onClick={handleAdd}
          className="btn-primary shrink-0"
        >
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search hostname, serial #, description, remarks, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="form-select w-36"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="form-select w-32"
            >
              <option value="">All Status</option>
              {[{ id: 1, name: 'sample' }].map((s) => (
                <option key={s.id} value={s.id}>
                  {s?.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="Employees"
          columns={employeesColumns}
          data={paged}
          keyExtractor={(employee) => employee.id}
          emptyMessage="No employees found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAsset ? 'Edit Asset' : 'Register New Asset'}
        // size="lg"
      >
        <input />
        {/* <AddItemModal
          initialData={editingAsset}
          existingTags={assets.map((a) => a.assetTag).filter((t) => t !== editingAsset?.assetTag)}
          existingSerials={assets
            .map((a) => a.serialNumber)
            .filter((s) => s !== editingAsset?.serialNumber)}

          onSave={handleSave}
          onCancel=
          
          formData={formData}
          setFormData={setFormData}
          formError={formError}
          setFormError={setFormError}
          isSubmitting={isLoading}
          setIsSubmitting={setIsLoading}
          statuses={statuses}
          editNewAsset={editNewAsset}
          setEditNewAsset={setEditNewAsset}
          handleClose={() => setModalOpen(false)}
          fetchItems={fetchAssets}
        /> */}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Delete"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {assets.find((a) => a.id === deleteConfirmId)?.name}
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-ghost">
              Cancel
            </button>
            <button onClick={handleDeleteConfirm} className="btn-danger">
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
