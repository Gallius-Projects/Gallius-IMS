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
  ImageIcon,
  File,
  DownloadIcon,
  EyeIcon,
  View,
} from 'lucide-react';
import { StatusBadge, ConditionBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import axiosInstance from '../../../../utils/axiosInstance';
import axios from 'axios';
import type { AssetsFields } from '../../../../types/assets';
import EditAssetModal from '../../../../components/modals/assets/edit-asset-modal';
import type { FilesFields } from '../../../../types/files';
import { AssetImage } from '../../../../components/ui-template/asset-preview';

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

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [asset, setAsset] = useState<AssetsFields>(null);

  const [fileHover, setFileHover] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [scrollUp, setScrollUp] = useState(false);

  const fetchAsset = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get(`/assets/getAsset/${id}`);

      setAsset(response.data);
    } catch (err) {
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
      asset?.inventoryLogs?.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [asset, id]
  );

  const handleFileDownload = async (file: FilesFields) => {
    try {
      const response = await axiosInstance.get(`/assets/filedownload/${file.id}`, {
        responseType: 'blob',
      });

      const url = URL.createObjectURL(response.data);

      const link = document.createElement('a');

      link.href = url;
      link.download = file.originalName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Failed to download file:', error);
    }
  };

  const handlePreviewImage = async (file: FilesFields) => {
    setIsLoading(true);

    try {
      const response = await axiosInstance.get(`/assets/filepreview/${file.id}`, {
        responseType: 'blob',
      });

      const objectUrl = URL.createObjectURL(response.data);

      setPreviewImage(objectUrl);
    } catch (error) {
      console.error('Failed to load image for preview', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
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
        <p>ERROR {error}</p>
        <button onClick={() => navigate('/assets')} className="btn-primary cursor-pointer">
          <ArrowLeft size={14} />
          Back to Assets
        </button>
        <button onClick={() => setError('')} className="btn-primary cursor-pointer">
          <ArrowLeft size={14} />
          Back to Asset Details
        </button>
      </div>
    );
  }

  if (previewImage) {
    return (
      <div
        className="flex h-full flex-col items-center justify-center gap-3"
        style={{ color: 'var(--text-muted)' }}
        onClick={() => setPreviewImage(null)}
      >
        <img
          src={previewImage}
          alt="Attachment preview"
          className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
          onClick={(e) => e.stopPropagation()}
        />

        <button
          onClick={() => {
            setPreviewImage(null);
          }}
          className="btn-primary cursor-pointer"
        >
          <ArrowLeft size={14} />
          Back to Asset Details
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            navigate('/assets');
          }}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-all duration-200"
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
          <button
            onClick={() => {
              setEditModalOpen(true);
            }}
            className="btn-ghost"
          >
            <Pencil size={14} />
            Edit
          </button>
          <button onClick={() => setDeleteOpen(true)} className="btn-danger">
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 grid-rows-2 gap-5 lg:grid-cols-3">
        {/* Left: Asset Info */}
        <div className="row-span-1 h-full space-y-4 lg:col-span-2">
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
                <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }}>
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
        <div className="row-span-2 gap-4 overflow-auto">
          <div className="card mb-4 flex flex-col overflow-auto p-5">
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
                      className="absolute left-0 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                      style={{ backgroundColor: ACTION_COLORS[txn.actionCode] || '#6B7280' }}
                    >
                      {txn.actionCode.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {txn.actionCode.charAt(0) + txn.actionCode.slice(1).toLowerCase()}
                      </p>
                      <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {new Date(txn.updatedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        &bull; {txn?.involvedUser?.firstName}
                      </p>
                      {txn.activity && (
                        <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {txn.activity}
                        </p>
                      )}
                    </div>
                    {i < assetTransactions?.length - 1 && <div className="mt-1" />}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card flex flex-col overflow-auto p-5">
            <h3 className="mb-4 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Files
            </h3>
            {asset?.files?.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                No related files uploaded.
              </p>
            ) : (
              <div className="relative space-y-0">
                {asset?.files?.map((f) => (
                  <div key={f.id} className="flex items-center pb-5 pl-9">
                    {/* Dot */}
                    <div
                      onMouseEnter={() => setFileHover(f.id)}
                      onMouseLeave={() => setFileHover(null)}
                      className={`absolute left-0 flex h-7 w-7 shrink-0 ${
                        fileHover === f.id &&
                        (f.mimeType === 'image/jpeg' || f.mimeType === 'image/png') &&
                        'cursor-pointer'
                      } items-center justify-center rounded-full text-[9px] font-bold text-white`}
                      title={
                        fileHover === f.id &&
                        (f.mimeType === 'image/jpeg' || f.mimeType === 'image/png') &&
                        'View'
                      }
                    >
                      {fileHover === f.id &&
                      (f.mimeType === 'image/jpeg' || f.mimeType === 'image/png') ? (
                        <View
                          className="h-6 w-6 text-blue-700"
                          onClick={() => handlePreviewImage(f)}
                        />
                      ) : f.mimeType === 'image/jpeg' || f.mimeType === 'image/png' ? (
                        <ImageIcon className="h-6 w-6" style={{ color: 'var(--text-primary)' }} />
                      ) : (
                        <File className="h-6 w-6" style={{ color: 'var(--text-primary)' }} />
                      )}
                    </div>
                    <div>
                      <p
                        onClick={() => handleFileDownload(f)}
                        className="max-w-35 cursor-pointer truncate text-xs font-semibold text-(--text-primary) hover:text-blue-700 hover:underline"
                        title={f.originalName}
                      >
                        {f.originalName}
                      </p>

                      <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {f.mimeType}
                      </p>
                      {f.size && (
                        <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {f.size}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Asset"
        size="lg"
        scrollUp={scrollUp}
      >
        <EditAssetModal
          initialData={asset}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          handleClose={() => setEditModalOpen(false)}
          fetchAssets={() => {
            navigate('/assets');
          }}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Confirm Delete"
        size="sm"
        scrollUp={scrollUp}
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
