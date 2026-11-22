import { AlertCircle, Loader2, Pencil, PencilOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useUserContext } from '../../contexts/UserContext';
import { useLibrariesContext } from '../../contexts/LibrariesContext';
import type { InventoryAssets } from '../../types/assets';
import axiosInstance from '../../utils/axiosInstance';
import { CATEGORY_LIST, CONDITION_LIST, STATUS_LIST } from '../../types/asset';
import SearchableDropdown from '../textfields/searchable-dropdown';

interface AddItemsModalProps {
  initialData: InventoryAssets;
  isSubmitting?: boolean;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
  fetchAssets?: () => void;
}

export default function AddItemModal({
  initialData,
  isSubmitting = false,
  setIsSubmitting,
  handleClose,
  fetchAssets = () => {},
}: AddItemsModalProps) {
  const { user } = useUserContext();
  const { categories, brands, locations, suppliers, offices, employees } = useLibrariesContext();

  const [editNewAsset, setEditNewAsset] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    oldAssetTag: initialData?.oldAssetTag ?? '',
    newAssetTag: initialData?.newAssetTag ?? '',
    serialNumber: initialData?.serialNumber ?? '',
    hostname: initialData?.hostname ?? '',
    status: initialData?.status ?? STATUS_LIST[0],
    categoryId: initialData?.categoryId ?? null,
    brandId: initialData?.brandId ?? null,
    locationId: initialData?.locationId ?? null,
    officeId: initialData?.officeId ?? null,
    supplierId: initialData?.supplierId ?? null,
    invoiceNo: initialData?.invoiceNo ?? null,
    purchasePrice: initialData?.purchasePrice ?? 0,
    datePurchased: initialData?.datePurchased
      ? initialData.datePurchased.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    dateDeployed: initialData?.dateDeployed
      ? initialData.dateDeployed.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    assetCondition: initialData?.assetCondition ?? CONDITION_LIST[0],
    isNew: initialData?.isNew ?? null,
    assignedTo: initialData?.assignedTo ?? '',
    deployedById: initialData?.deployedById ?? '',
    warrantyExpiry: initialData?.warrantyExpiry ? initialData.warrantyExpiry.slice(0, 10) : '',
    description: initialData?.description ?? '',
    remarks: initialData?.remarks ?? '',
  });

  const set = (field: string, value: string | number) => setForm((f) => ({ ...f, [field]: value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.oldAssetTag.trim()) e.oldAssetTag = 'Asset tag is required';
    if (!form.serialNumber.trim()) e.serialNumber = 'Serial number is required';
    if (!form.locationId) e.location = 'Location is required';
    if (form.purchasePrice < 0) e.purchasePrice = 'Price is invalid';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    if (!validate()) return;

    try {
      await axiosInstance.post('/assets/registerAsset', form);
      handleClose();

      fetchAssets();
    } catch (err: { message: string } | unknown) {
      setFormError((err as { message: string }).message || 'Failed to save asset item');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (formError) {
      modalRef.current?.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  }, [formError]);

  const handleAssetTag = async () => {
    if (user?.role?.role?.includes('superadmin') || user?.role?.role?.includes('admin')) {
      // if (!formData.categoryId || !formData.officeId || !formData.locationId) {
      //   setFormError('Please select a tenant, category, and location');

      //   setFormData((prev) => {
      //     return {
      //       ...prev,
      //       newAssetTag: '',
      //     };
      //   });
      //   setTimeout(() => {
      //     setFormError('');
      //   }, 8000);
      //   return;
      // }
      if (form.categoryId && form.officeId && form.locationId && form.isNew) {
        console.log('Generating new asset tag');
        const params = {
          officeId: form.officeId,
          categoryId: form.categoryId,
          locationId: form.locationId,
        };

        const response = await axiosInstance.get(`/items/generate-asset-tag`, {
          params,
        });

        const generatedAssetTag = response.data;
        setForm((prev) => ({
          ...prev,
          newAssetTag: generatedAssetTag,
        }));
      }
      if (!form.isNew) {
        setForm((prev) => ({
          ...prev,
          newAssetTag: '',
        }));
      }
    }
  };

  useEffect(() => {
    handleAssetTag();
  }, [form.categoryId, form.officeId, form.locationId, form.isNew]);

  const LabeledField = ({
    label,
    error,
    children,
  }: {
    label: string;
    error?: string;
    children: React.ReactNode;
  }) => (
    <div>
      <label
        className="mb-1 block text-xs font-semibold"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </label>
      {children}
      {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleFormSubmit}>
      <div ref={modalRef} className="gap-4">
        {formError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <LabeledField label="Asset Name *" error={errors.name}>
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Dell Latitude 5540"
            required
          />
        </LabeledField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LabeledField label="Category *">
            <SearchableDropdown
              label="Categories"
              placeholder="Select Category"
              data={categories}
              value={form.categoryId || null}
              onChange={(value: number | null) => {
                set('categoryId', value);
              }}
              required
            />
          </LabeledField>
          <LabeledField label="Brand *">
            <SearchableDropdown
              label="Brands"
              placeholder="Select Brand"
              data={brands}
              value={form.brandId || null}
              onChange={(value: number | null) => {
                set('brandId', value);
              }}
              required
            />
          </LabeledField>
          <LabeledField label="Supplier *">
            <SearchableDropdown
              label="Suppliers"
              placeholder="Select Supplier"
              data={suppliers}
              value={form.supplierId || null}
              onChange={(value: number | null) => {
                set('supplierId', value);
              }}
              required
            />
          </LabeledField>
          <LabeledField label="Tenant *">
            <SearchableDropdown
              label="Tenants"
              placeholder="Select Tenant"
              data={offices}
              value={form.officeId || null}
              onChange={(value: number | null) => {
                set('officeId', value);
              }}
              required
            />
          </LabeledField>
          <LabeledField label="Location *" error={errors.location}>
            <SearchableDropdown
              label="Locations"
              placeholder="Select Location"
              data={locations}
              value={form.locationId || null}
              onChange={(value: number | null) => {
                set('locationId', value);
              }}
              required
            />
          </LabeledField>
          <LabeledField label="Status">
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => set('status', e.target.value)}
            >
              {STATUS_LIST.map((s: string) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </LabeledField>
        </div>

        <LabeledField label="New / Old *" error={errors.assetTag}>
          {/* New/Old Indicator */}
          <div className="flex rounded-xl bg-slate-200 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                set('isNew', true);
                handleAssetTag();
              }}
              aria-pressed={form.isNew}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                form.isNew
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              New
            </button>

            <button
              type="button"
              onClick={() => {
                set('isNew', false);
              }}
              aria-pressed={!form.isNew}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                !form.isNew
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Old
            </button>
          </div>
        </LabeledField>

        <LabeledField label="New Asset Tag" error={errors.assetTag}>
          <div className="relative">
            <input
              className="form-input"
              value={form.assetTag}
              onChange={(e) => set('newAssetTag', e.target.value)}
              placeholder="e.g. GS-OA-26-L0001"
            />

            <div className="absolute top-1/2 right-3 flex -translate-y-1/2 gap-2">
              {/* Edit condition */}
              {/* {form?.newAssetTag && (
            )} */}
              <button
                type="button"
                onClick={() => setEditNewAsset(!editNewAsset)}
                className="cursor-pointer text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title={`${editNewAsset ? 'Editable' : 'Uneditable'}`}
              >
                {editNewAsset ? <Pencil className="h-4 w-4" /> : <PencilOff className="h-4 w-4" />}
              </button>

              {form?.newAssetTag && (
                <button
                  type="button"
                  onClick={() => {
                    set('newAssetTag', '');
                  }}
                  className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear new asset tag"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </LabeledField>
        <LabeledField label="Old Asset Tag" error={errors.assetTag}>
          <input
            className="form-input"
            value={form.assetTag}
            onChange={(e) => set('oldAssetTag', e.target.value)}
            placeholder="e.g. GSIT-001"
          />
        </LabeledField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LabeledField label="Hostname" error={errors.serialNumber}>
            <input
              className="form-input"
              value={form.serialNumber}
              onChange={(e) => set('hostname', e.target.value)}
              placeholder="e.g. SN-12345"
              required
            />
          </LabeledField>
          <LabeledField label="Serial Number *" error={errors.serialNumber}>
            <input
              className="form-input"
              value={form.serialNumber}
              onChange={(e) => set('serialNumber', e.target.value)}
              placeholder="e.g. SN-12345"
              required
            />
          </LabeledField>
          <LabeledField label="Purchase Price" error={errors.purchasePrice}>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-input"
              value={form.purchasePrice}
              onChange={(e) => set('purchasePrice', e.target.value)}
            />
          </LabeledField>
          <LabeledField label="Purchase Date">
            <input
              type="date"
              className="form-input"
              value={form.purchaseDate}
              onChange={(e) => set('purchaseDate', e.target.value)}
              style={{
                colorScheme: 'dark',
              }}
            />
          </LabeledField>
          <LabeledField label="Deployed By">
            <input
              className="form-input"
              value={form.assignedTo}
              onChange={(e) => set('deployedBy', e.target.value)}
              placeholder="e.g. John Doe"
            />
          </LabeledField>
          <LabeledField label="Date Deployed">
            <input
              type="date"
              className="form-input"
              value={form.purchaseDate}
              onChange={(e) => set('dateDeployed', e.target.value)}
              style={{
                colorScheme: 'dark',
              }}
            />
          </LabeledField>
          <LabeledField label="Assigned To">
            <input
              className="form-input"
              value={form.assignedTo}
              onChange={(e) => set('assignedTo', e.target.value)}
              placeholder="e.g. John Doe"
            />
          </LabeledField>
          <LabeledField label="Invoice No">
            <input
              className="form-input"
              value={form.invoiceNo}
              onChange={(e) => set('invoiceNo', e.target.value)}
              placeholder="e.g. S0FP3900C0G10"
            />
          </LabeledField>
          <LabeledField label="Warranty Expiry">
            <input
              type="date"
              className="form-input text-white"
              value={form.warrantyExpiry}
              onChange={(e) => set('warrantyExpiry', e.target.value)}
              style={{
                colorScheme: 'dark',
              }}
            />
          </LabeledField>
          <LabeledField label="Condition">
            <select
              className="form-select"
              value={form.condition}
              onChange={(e) => set('condition', e.target.value)}
            >
              {CONDITION_LIST.map((c: string) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </LabeledField>
        </div>

        <LabeledField label="Description">
          <textarea
            className="form-input resize-none"
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Brief description of the asset..."
          />
        </LabeledField>

        <LabeledField label="Remarks">
          <textarea
            className="form-input resize-none"
            rows={3}
            value={form.description}
            onChange={(e) => set('remarks', e.target.value)}
            placeholder="Deployment locations, user logs, physical conditions, etc."
          />
        </LabeledField>
      </div>

      {/* Modal Footer */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200/60 bg-slate-50 px-6 py-4 dark:border-slate-800/60 dark:bg-slate-900/50">
        <button
          type="button"
          onClick={() => handleClose()}
          className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-75 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Asset'
          )}
        </button>
      </div>
    </form>
  );
}
