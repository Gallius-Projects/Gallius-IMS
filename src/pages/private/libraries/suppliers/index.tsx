import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { SuppliersFields } from '../../../../types/suppliers';
import AddSupplierModal from '../../../../components/modals/libraries/suppliers/add-supplier-modal';
import EditSupplierModal from '../../../../components/modals/libraries/suppliers/edit-supplier-modal';
import dayjs from 'dayjs';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';

export function SuppliersPage() {
  const { isAuthenticated } = useUserContext();

  const [suppliers, setSuppliers] = useState<SuppliersFields>([]);

  const [search, setSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const [editingSupplier, setEditingSupplier] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [error, setError] = useState('');

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingSupplier(null);
    setAddModalOpen(true);
  };

  const handleEdit = (supplier: SuppliersFields) => {
    setEditingSupplier(supplier);
    setEditModalOpen(true);
  };

  const fetchSuppliers = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/libraries/getAllSuppliers', {
        params: {
          search,
        },
      });

      setSuppliers(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch suppliers error:', err);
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
        fetchSuppliers();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchSuppliers, isAuthenticated]);

  const columns: Column<SuppliersFields>[] = [
    {
      key: 'name',
      header: 'Supplier Name',
      render: (supplier) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {supplier.name}
          </p>
        </div>
      ),
    },
    {
      key: 'contactPerson',
      header: 'Contact',
      render: (supplier) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {supplier.contactPerson}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {supplier.contactNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (supplier) => (
        <span className="font-mono text-sm font-semibold" style={{ color: 'var(--accent)' }}>
          {supplier.email}
        </span>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (supplier) => <span className="text-xs">{supplier.address}</span>,
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (supplier) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(supplier.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (supplier) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {supplier?.updatedAt
              ? dayjs(supplier?.updatedAt).format('YYYY-MM-DD HH:mm:ss A')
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
      render: (supplier) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowLibrariesEdit && (
            <button
              onClick={() => handleEdit(supplier)}
              title="Edit supplier"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowLibrariesDelete && (
            <button
              onClick={() => setDeleteConfirmId(supplier.id)}
              title="Delete supplier"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const handleDeleteConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await axiosInstance.delete(`/libraries/deleteSupplier/${deleteConfirmId}`);

      fetchSuppliers();
      setDeleteConfirmId(null);
    } catch (err: { message: string } | unknown) {
      setError((err as { message: string }).message || 'Failed to delete supplier');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Suppliers</h1>
          <p className="page-subtitle">{suppliers.length} total suppliers registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Supplier
        </button>
      </div>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by supplier name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>
      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          data={suppliers}
          columns={columns}
          tableName="suppliers"
          keyExtractor={(supplier) => supplier.id}
          emptyMessage="No suppliers found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Supplier"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddSupplierModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchSuppliers}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Supplier"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditSupplierModal
          initialData={editingSupplier}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchSuppliers}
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
              {suppliers.find((a) => a.id === deleteConfirmId)?.name}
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
