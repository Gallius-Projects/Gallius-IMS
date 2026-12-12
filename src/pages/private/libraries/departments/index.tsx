import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { DepartmentsFields } from '../../../../types/departments';
import AddDepartmentModal from '../../../../components/modals/libraries/departments/add-department-modal';
import EditDepartmentModal from '../../../../components/modals/libraries/departments/edit-department-modal';
import dayjs from 'dayjs';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';
// import AddEditDepartmentModal from '../../../../components/modals/add-edit-Department-modal';

export function DepartmentsPage() {
  const { isAuthenticated } = useUserContext();

  const [departments, setDepartments] = useState<DepartmentsFields>([]);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [editingDepartment, setEditingDepartment] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingDepartment(null);
    setAddModalOpen(true);
  };

  const handleEdit = (department: DepartmentsFields) => {
    setEditingDepartment(department);
    setEditModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    console.log('delete');
  };

  const columns: Column<DepartmentsFields>[] = [
    {
      key: 'name',
      header: 'Department Name',
      render: (department) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {department.name}
          </p>
        </div>
      ),
    },
    {
      key: 'abbreviation',
      header: 'Abbreviation',
      render: (department) => (
        <span className="font-mono text-sm font-semibold" style={{ color: 'var(--accent)' }}>
          {department.abbreviation}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (department) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(department.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center',
      render: (asset) => (
        <div className="flex items-center justify-center gap-2">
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

  const fetchDepartments = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/libraries/getAllDepartments', {
        params: {
          search,
        },
      });

      setDepartments(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch Categories error:', err);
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
        fetchDepartments();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchDepartments, isAuthenticated]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{departments.length} total departments registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Department
        </button>
      </div>

      {/* Filters */}
      {/* <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1 border-2">
          <Search
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="form-input pl-9"
            placeholder="Search by name, tag, serial, assignee..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={14} style={{ color: 'var(--text-muted)' }} />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-32"
          >
            <option value="">All Status</option>
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={DepartmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-36"
          >
            <option value="">All departments</option>
            {departments.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div> */}

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by Department name or abbreviation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="departments"
          columns={columns}
          data={departments}
          page={1}
          setPage={() => {}}
          keyExtractor={(asset) => asset.id}
          emptyMessage="No departments found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
          isLoading={isLoading}
          pagination={() => {}}
        />
      </div>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Department"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddDepartmentModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchDepartments}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Department"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditDepartmentModal
          initialData={editingDepartment}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchDepartments}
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
              {departments.find((a) => a.id === deleteConfirmId)?.name}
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
