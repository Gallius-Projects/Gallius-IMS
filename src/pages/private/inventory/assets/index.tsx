import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Filter, X, Paperclip } from 'lucide-react';
import { StatusBadge, ConditionBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { AssetsFields } from '../../../../types/assets';
import { useUserContext } from '../../../../contexts/UserContext';
import axiosInstance from '../../../../utils/axiosInstance';
import type { Pagination } from '../../../../types/pagination';
import AddAssetModal from '../../../../components/modals/assets/add-asset-modal';
import EditAssetModal from '../../../../components/modals/assets/edit-asset-modal';
import AssetFilterModal from '../../../../components/modals/assets/asset-filter-modal';
import AssetFilesUploadModal from '../../../../components/modals/assets/files-upload-modal';

const PAGE_SIZE = 10;

export function AssetsPage() {
  const navigate = useNavigate();

  const { user, isAuthenticated } = useUserContext();

  // Data states
  const [assets, setAssets] = useState<AssetsFields[]>([]);
  const [pagination, setPagination] = useState<Pagination>();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [officeFilter, setOfficeFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [filesUploadModalOpen, setFilesUploadModalOpen] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);

  const [editingAsset, setEditingAsset] = useState<AssetsFields | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [scrollUp, setScrollUp] = useState(false);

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
          officeId: officeFilter,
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
  }, [search, page, categoryFilter, officeFilter, statusFilter]);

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
    setAddModalOpen(true);
  };

  const handleEdit = (asset: AssetsFields) => {
    setEditingAsset(asset);
    setEditModalOpen(true);
  };

  const handleUploadFiles = (asset: AssetsFields) => {
    setEditingAsset(asset);
    setFilesUploadModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const assetColumns: Column<AssetsFields>[] = [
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
          {user?.role?.allowInventorySystemAttach && (
            <button
              onClick={() => handleUploadFiles(asset)}
              title="Upload Files"
              className="table-action-btn cursor-pointer"
            >
              <Paperclip size={14} />
            </button>
          )}

          {user?.role?.allowInventorySystemView && (
            <button
              onClick={() => navigate(`/assets/${asset.id}`)}
              title="View details"
              className="table-action-btn cursor-pointer"
            >
              <Eye size={14} />
            </button>
          )}

          {user?.role?.allowInventorySystemEdit && (
            <button
              onClick={() => handleEdit(asset)}
              title="Edit asset"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowInventorySystemDelete && (
            <button
              onClick={() => setDeleteConfirmId(asset.id)}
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Assets</h1>
          <p className="page-subtitle">{assets.length} total assets registered</p>
        </div>
        {user?.role?.allowInventorySystemAdd && (
          <button onClick={handleAdd} className="btn-primary shrink-0">
            <Plus size={16} />
            Add Asset
          </button>
        )}
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex w-full flex-wrap items-center justify-end gap-4">
          {(categoryFilter !== 'all' || officeFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setCategoryFilter('all');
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

      {/* Filter Modal */}
      <Modal
        isOpen={openFilter}
        onClose={() => setOpenFilter(false)}
        title="Asset Filter"
        size="sm"
        scrollUp={scrollUp}
      >
        <AssetFilterModal
          isLoading={isLoading}
          handleClose={() => setOpenFilter(false)}
          handleSet={(e: {
            searchTerm: string;
            selectedStatus: string;
            selectedCategory: string;
            selectedOffice: string;
          }) => {
            setSearch(e.searchTerm);
            setStatusFilter(e.selectedStatus);
            setCategoryFilter(e.selectedCategory);
            setOfficeFilter(e.selectedOffice);

            setPage(1);
          }}
        />
      </Modal>

      {/* File Upload Modal */}
      <Modal
        isOpen={filesUploadModalOpen}
        onClose={() => setFilesUploadModalOpen(false)}
        title="Upload Files"
        size="sm"
        scrollUp={scrollUp}
      >
        <AssetFilesUploadModal
          assetId={editingAsset?.id}
          assetName={editingAsset?.name}
          previouslyAdded={editingAsset?.files}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          handleClose={() => setFilesUploadModalOpen(false)}
          fetchAssets={fetchAssets}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register New Asset"
        size="lg"
        scrollUp={scrollUp}
      >
        <AddAssetModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          handleClose={() => setAddModalOpen(false)}
          fetchAssets={fetchAssets}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Asset"
        size="lg"
        scrollUp={scrollUp}
      >
        <EditAssetModal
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
        size="lg"
        scrollUp={scrollUp}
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
