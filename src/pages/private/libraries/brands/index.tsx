import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { BrandsFields } from '../../../../types/brands';
import AddBrandModal from '../../../../components/modals/libraries/brands/add-brand-modal';
import EditBrandModal from '../../../../components/modals/libraries/brands/edit-brand-modal';
import dayjs from 'dayjs';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';

export function BrandsPage() {
  const { user, isAuthenticated } = useUserContext();

  const [brands, setBrands] = useState<BrandsFields>([]);

  const [search, setSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [editingBrand, setEditingBrand] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingBrand(null);
    setAddModalOpen(true);
  };

  const handleEdit = (brand: BrandsFields) => {
    setEditingBrand(brand);
    setEditModalOpen(true);
  };

  const columns: Column<BrandsFields>[] = [
    {
      key: 'name',
      header: 'Brand Name',
      render: (brand) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {brand.name}
          </p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (brand) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(brand.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (brand) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {brand?.updatedAt ? dayjs(brand?.updatedAt).format('YYYY-MM-DD HH:mm:ss A') : '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'flex items-center justify-center',
      className: 'flex items-center justify-center',
      render: (brand) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowLibrariesEdit && (
            <button
              onClick={() => handleEdit(brand)}
              title="Edit brand"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowLibrariesDelete && (
            <button
              onClick={() => setDeleteConfirmId(brand.id)}
              title="Delete brand"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const fetchBrands = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/libraries/getAllBrands', {
        params: {
          search,
        },
      });

      setBrands(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch Brands error:', err);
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
        fetchBrands();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchBrands, isAuthenticated]);

  const handleDeleteConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await axiosInstance.delete(`/libraries/deleteBrand/${deleteConfirmId}`);

      fetchBrands();
      setDeleteConfirmId(null);
    } catch (err: { message: string } | unknown) {
      setError((err as { message: string }).message || 'Failed to delete brand');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Brands</h1>
          <p className="page-subtitle">{brands.length} total brands registered</p>
        </div>

        {user?.role?.allowLibrariesAdd && (
          <button onClick={handleAdd} className="btn-primary shrink-0">
            <Plus size={16} />
            Add Brand
          </button>
        )}
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by brand name or abbreviation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="brands"
          columns={columns}
          data={brands}
          keyExtractor={(asset) => asset.id}
          emptyMessage="No brands found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Brand"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddBrandModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchBrands}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Brand"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditBrandModal
          initialData={editingBrand}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchBrands}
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
              {brands.find((a) => a.id === deleteConfirmId)?.name}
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
