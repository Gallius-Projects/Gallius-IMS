import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useUserContext } from '../../../../contexts/UserContext';
import type { Categories } from '../../../../types/categories';
import AddEditCategoryModal from '../../../../components/modals/add-edit-category-modal';

export function CategoriesPage({ categories }) {
  const navigate = useNavigate();

  const { isAuthenticated } = useUserContext();

  // Data states
  //   const [categories, setCategories] = useState<Categories[]>([]);

  const [search, setSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [IsLoading, setIsLoading] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAdd = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: Categories) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  //   const handleSave = (data: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
  //     if (editingCategory) {
  //       const updated: Asset = {
  //         ...editingCategory,
  //         ...data,
  //         updatedAt: new Date().toISOString(),
  //       };
  //       onUpdate(updated, editingAsset);
  //     } else {
  //       console.log('asd');
  //     }
  //     setModalOpen(false);
  //   };

  const handleDeleteConfirm = () => {
    console.log('delete');
  };

  const columns: Column<Categories>[] = [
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
            {category.createdAt.toString()}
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

  console.log(categories);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">{categories.length} total categories registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Category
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
      </div> */}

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
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
      >
        <AddEditCategoryModal setIsLoading={setIsLoading} onClose={() => setModalOpen(false)} />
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
