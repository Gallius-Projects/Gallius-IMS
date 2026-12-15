import { useState, useCallback, useEffect } from 'react';
import { Plus, Search, Pencil, Trash2, Filter, X } from 'lucide-react';
import type { PositionsFields } from '../../../../types/positions';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';
import dayjs from 'dayjs';
import EditPositionModal from '../../../../components/modals/user-management/positions/edit-position-modal';
import AddPositionModal from '../../../../components/modals/user-management/positions/add-position-modal';
import PositionsFilterModal from '../../../../components/modals/user-management/positions/positions-filter-modal';

export function PositionsPage() {
  const { user, isAuthenticated } = useUserContext();

  // Data states
  const [positions, setPositions] = useState<PositionsFields[]>([]);

  const [search, setSearch] = useState('');

  const [openFilter, setOpenFilter] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState('all');

  const [editingPosition, setEditingPosition] = useState<PositionsFields | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingPosition(null);
    setAddModalOpen(true);
  };

  const handleEdit = (position: PositionsFields) => {
    setEditingPosition(position);
    setEditModalOpen(true);
  };

  // Fetch Positions callback
  const fetchPositions = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/positions/getAllPositions', {
        params: { search, departmentId: departmentFilter },
      });

      setPositions(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch Positions error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, departmentFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchPositions();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchPositions, isAuthenticated]);

  const columns: Column<PositionsFields>[] = [
    {
      key: 'name',
      header: 'Position',
      render: (position) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
            {position.name}
          </p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (position) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {position.department.name}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (position) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(position.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (position) => (
        <div>
          {position.updatedAt ? (
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {dayjs(position.updatedAt).format('YYYY-MM-DD HH:mm:ss A')}
            </p>
          ) : (
            '--'
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center',
      render: (position) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowUMEdit && (
            <button
              onClick={() => handleEdit(position)}
              title="Edit Position"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowUMDelete && (
            <button
              onClick={() => setDeleteConfirmId(position.id)}
              title="Delete Position"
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
          <h1 className="page-title">Positions</h1>
          <p className="page-subtitle">{positions.length} total positions registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Position
        </button>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex w-full flex-wrap items-center justify-end gap-4">
          {departmentFilter !== 'all' && (
            <button
              onClick={() => {
                setDepartmentFilter('all');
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
          tableName="positions"
          columns={columns}
          data={positions}
          keyExtractor={(position) => position.id}
          emptyMessage="No positions found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      <Modal
        isOpen={openFilter}
        onClose={() => setOpenFilter(false)}
        title="Position Filter"
        size="sm"
        scrollUp={scrollUp}
      >
        <PositionsFilterModal
          isLoading={isLoading}
          handleClose={() => setOpenFilter(false)}
          handleSet={(e: { searchTerm: string; selectedDepartment: string }) => {
            setSearch(e.searchTerm);
            setDepartmentFilter(e.selectedDepartment);
          }}
        />
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Position"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddPositionModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchPositions}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Position"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditPositionModal
          initialData={editingPosition}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchPositions}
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
              {positions.find((a) => a.id === deleteConfirmId)?.name}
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
