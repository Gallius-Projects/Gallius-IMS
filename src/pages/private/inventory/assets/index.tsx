import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Asset } from '../../../../types/asset';
import { STATUS_LIST } from '../../../../types/asset';
import { StatusBadge, ConditionBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { InventoryAssets } from '../../../../types/assets';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';
import type { Pagination } from '../../../../types/pagination';
import AddItemModal from '../../../../components/modals/assets/add-asset-modal';
import EditItemModal from '../../../../components/modals/assets/edit-asset-modal';

interface AssetsPageProps {
  onAdd: (asset: Asset) => void;
  onUpdate: (updated: Asset, old: Asset) => void;
  onDelete: (id: string) => void;
}

const PAGE_SIZE = 10;

export function AssetsPage({ onAdd, onUpdate, onDelete }: AssetsPageProps) {
  const navigate = useNavigate();

  const { user, isAuthenticated } = useUserContext();
  const { categories } = useLibrariesContext();

  // Data states
  const [assets, setAssets] = useState<InventoryAssets[]>([]);
  const [pagination, setPagination] = useState<Pagination>();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [scrollUp, setScrollUp] = useState(false);

  // const filtered = useMemo(() => {
  //   return assets.filter((a) => {
  //     const q = search.toLowerCase();
  //     const matchSearch =
  //       !q ||
  //       a.name.toLowerCase().includes(q) ||
  //       a.assetTag.toLowerCase().includes(q) ||
  //       a.serialNumber.toLowerCase().includes(q) ||
  //       (a.assignedTo ?? '').toLowerCase().includes(q);
  //     const matchStatus = !statusFilter || a.status === statusFilter;
  //     const matchCat = !categoryFilter || a.category === categoryFilter;
  //     return matchSearch && matchStatus && matchCat;
  //   });
  // }, [assets, search, statusFilter, categoryFilter]);

  // Fetch Items callback
  const fetchAssets = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/assets/getAllAssets', {
        params: {
          requestedPage: page,
          limit: PAGE_SIZE,
          search,
          status: statusFilter,
          categoryId: categoryFilter,
        },
      });

      setAssets(response.data.data);
      setPagination(response.data.pagination);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch assets error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, page, statusFilter, categoryFilter]);

  // useEffect(() => {
  //   const filtered = assets.filter((asset) => {
  //     const matchesStatus =
  //       !statusFilter ||
  //       statusFilter.toLowerCase() === 'all' ||
  //       asset.status?.toLowerCase() === statusFilter.toLowerCase();

  //     const matchesCategory =
  //       !categoryFilter ||
  //       categoryFilter.toLowerCase() === 'all' ||
  //       asset.categoryId === Number(categoryFilter);

  //     return matchesStatus && matchesCategory;
  //   });

  //   setFilteredAssets(filtered);
  // }, [assets, statusFilter, categoryFilter]);

  // console.log({ statusFilter, categoryFilter });

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchAssets();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchAssets, isAuthenticated]);

  const handleAdd = () => {
    setEditingAsset(null);
    setModalOpen(true);
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setEditModalOpen(true);
  };

  const handleSave = (data: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingAsset) {
      const updated: Asset = {
        ...editingAsset,
        ...data,
        updatedAt: new Date().toISOString(),
      };
      onUpdate(updated, editingAsset);
    } else {
      const newAsset: Asset = {
        ...data,
        id: `asset-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onAdd(newAsset);
    }
    setModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const assetColumns: Column<Asset>[] = [
    {
      key: 'id',
      header: 'Id',
      render: (asset) => (
        <div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {asset?.id}
          </p>
        </div>
      ),
    },
    {
      key: 'oldAssetTag',
      header: 'Asset Tag',
      render: (asset) => (
        <div>
          <p className="text-xs" style={{ color: 'var(--text-primary)' }}>
            {asset?.newAssetTag}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {asset?.oldAssetTag}
          </p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (asset) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {asset.name}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {asset.serialNumber}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (asset) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {asset?.category?.name}
          </p>
        </div>
      ),
    },
    {
      key: 'condition',
      header: 'Condition',
      render: (asset) => <ConditionBadge condition={asset.assetCondition} size="sm" />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (asset) => <StatusBadge status={asset.status} size="sm" />,
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (asset) =>
        asset.assignedTo ? (
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              {asset?.assignedEmp?.firstName} {asset?.assignedEmp?.lastName}
            </p>
            {asset.assignedEmp.department && (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {asset?.assignedEmp?.department?.name}
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            —
          </span>
        ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (asset) => <span className="text-xs">{asset?.location?.name}</span>,
    },
    {
      key: 'purchasePrice',
      header: 'Value',
      render: (asset) => (
        <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          ₱{asset.purchasePrice.toLocaleString()}
        </span>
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
          <h1 className="page-title">Assets</h1>
          <p className="page-subtitle">{assets.length} total assets registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Asset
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
              {STATUS_LIST.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="Assets"
          data={assets}
          columns={assetColumns}
          page={page}
          setPage={setPage}
          keyExtractor={(asset) => asset.id}
          emptyMessage="No assets found matching your filters."
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
          pagination={{ totalPages: pagination?.totalPages, pageSize: PAGE_SIZE }}
        />
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Asset"
        scrollUp={scrollUp}
      >
        <AddItemModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          handleClose={() => setModalOpen(false)}
          fetchAssets={fetchAssets}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Asset"
        scrollUp={scrollUp}
      >
        <EditItemModal
          initialData={editingAsset}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          handleClose={() => setEditModalOpen(false)}
          fetchAssets={fetchAssets}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Delete"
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
