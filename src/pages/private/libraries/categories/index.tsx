import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useUserContext } from '../../../../contexts/UserContext';
import type { CategoriesFields } from '../../../../types/categories';
import AddCategoryModal from '../../../../components/modals/libraries/categories/add-category-modal';
import EditCategoryModal from '../../../../components/modals/libraries/categories/edit-category-modal';
import dayjs from 'dayjs';
import axiosInstance from '../../../../utils/axiosInstance';

export function CategoriesPage() {
  const { user, isAuthenticated } = useUserContext();
  const [categories, setCategories] = useState<CategoriesFields>([]);

  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [editingCategory, setEditingCategory] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingCategory(null);
    setAddModalOpen(true);
  };

  const handleEdit = (category: CategoriesFields) => {
    setEditingCategory(category);
    setEditModalOpen(true);
  };

  const columns: Column<CategoriesFields>[] = [
    {
      key: 'name',
      header: 'Category Name',
      render: (category) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {category.name}
          </p>
        </div>
      ),
    },
    {
      key: 'abbreviation',
      header: 'Abbreviation',
      render: (category) => (
        <span className="font-mono text-sm font-semibold" style={{ color: 'var(--accent)' }}>
          {category.abbreviation}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (category) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(category.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (category) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {category?.updatedAt
              ? dayjs(category?.updatedAt).format('YYYY-MM-DD HH:mm:ss A')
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
      render: (category) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowLibrariesEdit && (
            <button
              onClick={() => handleEdit(category)}
              title="Edit asset"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowLibrariesDelete && (
            <button
              onClick={() => setDeleteConfirmId(category.id)}
              title="Delete asset"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/libraries/getAllCategories', {
        params: {
          search,
        },
      });

      setCategories(response.data);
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
        fetchCategories();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchCategories, isAuthenticated]);

  const handleDeleteConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await axiosInstance.delete(`/libraries/deleteCategory/${deleteConfirmId}`);

      fetchCategories();
      setDeleteConfirmId(null);
    } catch (err: { message: string } | unknown) {
      setError((err as { message: string }).message || 'Failed to delete category');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">{categories.length} total categories registered</p>
        </div>

        {user?.role?.allowLibrariesAdd && (
          <button onClick={handleAdd} className="btn-primary shrink-0">
            <Plus size={16} />
            Add Category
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
            placeholder="Search by category name or abbreviation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>
      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="Categories"
          columns={columns}
          data={categories}
          keyExtractor={(asset) => asset.id}
          emptyMessage="No categories found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Category"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddCategoryModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchCategories}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Category"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditCategoryModal
          initialData={editingCategory}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchCategories}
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
              {categories.find((a) => a.id === deleteConfirmId)?.name}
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
