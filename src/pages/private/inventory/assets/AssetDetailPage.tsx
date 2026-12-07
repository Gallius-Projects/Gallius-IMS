import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MapPin,
  Tag,
  User,
  Building2,
  Calendar,
  DollarSign,
  Shield,
  Package,
  ClipboardList,
} from 'lucide-react';
import type { Asset, Transaction } from '../../../../types/asset';
import { StatusBadge, ConditionBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import { AssetForm } from '../../../../components/AssetForm';
import type { InventoryAssets } from '../../../../types/assets';
import axiosInstance from '../../../../utils/axiosInstance';
import axios from 'axios';
import AddItemModal from '../../../../components/modals/assets/add-asset-modal';
import EditItemModal from '../../../../components/modals/assets/edit-asset-modal';

interface AssetDetailPageProps {
  scrollUp?: () => void;
  fetchAssets?: () => void;
}

const ACTION_COLORS: Record<string, string> = {
  REGISTERED: '#8B5CF6',
  DEPLOYED: '#3B82F6',
  RETURNED: '#10B981',
  DONATED: '#F59E0B',
  DISPOSED: '#EF4444',
  MAINTENANCE: '#F97316',
  UPDATED: '#6B7280',
  DELETED: '#EF4444',
};

export function AssetDetailPage({ scrollUp, fetchAssets = () => {} }: AssetDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [asset, setAsset] = useState<InventoryAssets>(null);

  const [IsLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAsset = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get(`/assets/getAsset/${id}`);

      console.log(response.data);

      setAsset(response.data);
    } catch (err) {
      scrollUp?.();
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to add asset.');
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAsset();
  }, [id]);

  const assetTransactions = useMemo(
    () =>
      asset?.inventorylogs?.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [asset, id]
  );

  if (IsLoading) {
    return (
      <div
        className="flex h-64 flex-col items-center justify-center gap-3"
        style={{ color: 'var(--text-muted)' }}
      >
        <Package size={40} style={{ opacity: 0.3 }} />
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex h-64 flex-col items-center justify-center gap-3"
        style={{ color: 'var(--text-muted)' }}
      >
        <Package size={40} style={{ opacity: 0.3 }} />
        <p>ERROR{error}</p>
        <button onClick={() => navigate('/assets')} className="btn-primary">
          <ArrowLeft size={14} />
          Back to Assets
        </button>
      </div>
    );
  }

  console.log(asset);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/assets')}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-all duration-200"
          style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
            (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--accent-light)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }}
        >
          <ArrowLeft size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="page-title truncate">{asset?.name}</h1>
          <p className="page-subtitle">
            {asset?.oldAssetTag} &bull; {asset?.serialNumber}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditOpen(true)} className="btn-ghost">
            <Pencil size={14} />
            Edit
          </button>
          <button onClick={() => setDeleteOpen(true)} className="btn-danger">
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left: Asset Info */}
        <div className="space-y-4 lg:col-span-2">
          {/* Overview card */}
          <div className="card p-5">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent)' }}
                >
                  <Package size={22} />
                </div>
                <div>
                  <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {asset?.name}
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {asset?.category?.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ConditionBadge condition={asset?.assetCondition} />
                <StatusBadge status={asset?.status} />
              </div>
            </div>

            {asset?.description && (
              <p
                className="mb-4 border-b pb-4 text-sm"
                style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}
              >
                {asset?.description}
              </p>
            )}

            <div className="space-y-0.5">
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <Tag size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Asset Tag
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.oldAssetTag}
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.newAssetTag}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <ClipboardList size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Serial Number
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.serialNumber}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <MapPin size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Location
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.location?.name}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
                  <User size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Assigned To
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.assignedTo
                      ? `${asset?.assignedEmp?.firstName} ${asset?.assignedEmp?.lastName}`
                      : '--'}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <Building2 size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Department
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.assignedTo ? asset?.assignedEmp?.department?.name : '--'}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <Package size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Supplier
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {asset?.supplier?.name}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <DollarSign size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Purchase Price
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {`₱${asset?.purchasePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                  </p>
                </div>
              </div>
              <div
                className="flex items-start gap-3 border-b py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }}>
                  <Calendar size={15} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Purchase Date
                  </p>
                  <p
                    className="mt-0.5 text-sm font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {new Date(asset?.datePurchased).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              {asset?.warrantyExpiry && (
                <div
                  className="flex items-start gap-3 border-b py-2.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
                    <Shield size={15} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Warranty Expiry
                    </p>
                    <p
                      className="mt-0.5 text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {new Date(asset?.warrantyExpiry).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="card p-5">
          <h3 className="mb-4 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Activity Timeline
          </h3>
          {assetTransactions?.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              No activity recorded.
            </p>
          ) : (
            <div className="relative space-y-0">
              {/* Vertical line */}
              <div
                className="absolute top-0 bottom-0 left-3 w-px"
                style={{ backgroundColor: 'var(--border)' }}
              />
              {assetTransactions?.map((txn, i) => (
                <div key={txn.id} className="relative pb-5 pl-9">
                  {/* Dot */}
                  <div
                    className="absolute left-0 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                    style={{ backgroundColor: ACTION_COLORS[txn.action] || '#6B7280' }}
                  >
                    {txn.action.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {txn.action.charAt(0) + txn.action.slice(1).toLowerCase()}
                    </p>
                    <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {new Date(txn.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      &bull; {txn.performedBy}
                    </p>
                    {txn.notes && (
                      <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {txn.notes}
                      </p>
                    )}
                  </div>
                  {i < assetTransactions?.length - 1 && <div className="mt-1" />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title={'Edit Asset'} scrollUp>
        <AddItemModal
          isSubmitting={IsLoading}
          setIsSubmitting={setIsLoading}
          handleClose={() => setEditOpen(false)}
          fetchAssets={() => {}}
          scrollUp={() => console.log(1)}
        />
      </Modal>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Asset"
        scrollUp={scrollUp}
      >
        <EditItemModal
          initialData={asset}
          isSubmitting={IsLoading}
          setIsSubmitting={setIsLoading}
          handleClose={() => setEditOpen(false)}
          fetchAssets={fetchAssets}
          scrollUp={() => setScrollUp((prev) => prev + 1)}
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Confirm Delete"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to permanently delete{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{asset?.name}</strong>?
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button onClick={() => {}} className="btn-danger">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
