import { AlertCircle, Loader2, Pencil, PencilOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useUserContext } from '../../../contexts/UserContext';
import { useLibrariesContext } from '../../../contexts/LibrariesContext';
import type { AssetFormData, AssetsFields } from '../../../types/assets';
import axiosInstance from '../../../utils/axiosInstance';
import { CONDITION_LIST, STATUS_LIST } from '../../../types/asset';
import SearchableDropdown from '../../textfields/searchable-dropdown';
import '../../../App.css';
import dayjs from 'dayjs';
import NormalDropdown from '../../textfields/normal-dropdown';
import MUIDatePicker from '../../textfields/MUIDatePicker';
import axios from 'axios';

interface EditAssetModalProps {
  initialData: AssetsFields;
  isLoading?: boolean;
  setisLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
  fetchAssets?: () => void;
  scrollUp?: () => void;
}

export default function EditAssetModal({
  initialData,
  isLoading = false,
  setisLoading,
  handleClose,
  fetchAssets = () => {},
  scrollUp,
}: EditAssetModalProps) {
  const { user } = useUserContext();
  const { categories, brands, locations, suppliers, offices, employees } = useLibrariesContext();

  const [editNewAsset, setEditNewAsset] = useState(false);

  console.log(initialData);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<AssetFormData>({
    name: initialData?.name ?? '',
    oldAssetTag: initialData?.oldAssetTag ?? '',
    newAssetTag: initialData?.newAssetTag ?? '',
    serialNumber: initialData?.serialNumber ?? '',
    hostname: initialData?.hostname ?? '',
    status: initialData?.status ?? STATUS_LIST[0].toUpperCase(),
    categoryId: initialData?.categoryId ?? null,
    brandId: initialData?.brandId ?? null,
    locationId: initialData?.locationId ?? null,
    officeId: initialData?.officeId ?? null,
    supplierId: initialData?.supplierId ?? null,
    invoiceNo: initialData?.invoiceNo ?? null,
    dateDeployed: initialData?.dateDeployed ? initialData.dateDeployed.slice(0, 10) : null,
    datePurchased: initialData?.datePurchased ? initialData.datePurchased.slice(0, 10) : null,
    purchasePrice: initialData?.purchasePrice ?? 0,
    assetCondition: initialData?.assetCondition ?? CONDITION_LIST[0].toUpperCase(),
    isNew: initialData?.isNew ?? true,
    assignedTo: initialData?.assignedTo ?? null,
    deployedById: initialData?.deployedById ?? null,
    warrantyExpiry: initialData?.warrantyExpiry ? initialData.warrantyExpiry.slice(0, 10) : '',
    description: initialData?.description ?? '',
    remarks: initialData?.remarks ?? '',
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.categoryId) e.location = 'Catgory is required';
    if (!form.supplierId) e.supplier = 'Supplier is required';
    if (!form.officeId) e.office = 'Office is required';
    if (!form.locationId) e.location = 'Location is required';
    if (!form.serialNumber.trim()) e.serialNumber = 'Serial number is required';
    if (form.purchasePrice < 0) e.purchasePrice = 'Price is invalid';
    if (form.datePurchased) e.datePurchased = 'Purchased Date is required';
    if (form.invoiceNo) e.invoiceNo = 'Invoice Number is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setisLoading(true);

    if (!validate()) {
      setIsLoading(false);
      return;
    }

    try {
      await axiosInstance.post('/assets/updateAsset', { ...form, updatedBy: user.uuid });
      handleClose();

      fetchAssets();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || 'Failed to add asset.');
      } else {
        setFormError('An unexpected error occurred.');
      }
      scrollUp?.();
    } finally {
      setisLoading(false);
    }
  };

  const handleAssetTag = async () => {
    if (form.categoryId && form.officeId && form.locationId && form.isNew) {
      console.log('Generating new asset tag');
      const params = {
        officeId: form.officeId,
        categoryId: form.categoryId,
        locationId: form.locationId,
      };

      const response = await axiosInstance.get('/assets/generateAssetTag', {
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
  };

  useEffect(() => {
    if (
      (user?.role?.role?.includes('superadmin') || user?.role?.role?.includes('admin')) &&
      editNewAsset
    ) {
      handleAssetTag();
    }
  }, [form.categoryId, form.officeId, form.locationId, form.isNew]);

  return (
    <form onSubmit={handleFormSubmit}>
      {formError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-4">
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Asset Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. Dell PowerEdge R740"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors?.name && <p className="mt-0.5 text-xs text-red-500">{errors?.name}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Category *
            </label>
            <SearchableDropdown
              label="Categories"
              placeholder="Select Category"
              data={categories}
              value={form.categoryId || null}
              onChange={(value: number | null) => {
                setForm({
                  ...form,
                  categoryId: value,
                });
              }}
              required
            />
            {errors?.categoryId && (
              <p className="mt-0.5 text-xs text-red-500">{errors?.categoryId}</p>
            )}
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Brand *
            </label>
            <SearchableDropdown
              label="Brands"
              placeholder="Select Brand"
              data={brands}
              value={form.brandId || null}
              onChange={(value: number | null) => {
                setForm({
                  ...form,
                  brandId: value,
                });
              }}
              required
            />
            {errors?.brandId && <p className="mt-0.5 text-xs text-red-500">{errors?.brandId}</p>}
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Supplier *
            </label>
            <SearchableDropdown
              label="Suppliers"
              placeholder="Select Supplier"
              data={suppliers}
              value={form.supplierId || null}
              onChange={(value: number | null) => {
                setForm({
                  ...form,
                  supplierId: value,
                });
              }}
              required
            />
            {errors?.supplierId && (
              <p className="mt-0.5 text-xs text-red-500">{errors?.supplierId}</p>
            )}
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Tenant *
            </label>
            <SearchableDropdown
              label="Tenants"
              placeholder="Select Tenant"
              data={offices}
              value={form.officeId || null}
              onChange={(value: number | null) => {
                setForm({
                  ...form,
                  officeId: value,
                });
              }}
              required
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Location *
            </label>
            <SearchableDropdown
              label="Locations"
              placeholder="Select Location"
              data={locations}
              value={form.locationId || null}
              onChange={(value: number | null) => {
                setForm({
                  ...form,
                  locationId: value,
                });
              }}
              required
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Status
            </label>

            <NormalDropdown
              label="Status"
              placeholder="Select Status"
              data={STATUS_LIST}
              value={form.status || ''}
              onChange={(value: string | null) => {
                setForm({
                  ...form,
                  status: value,
                });
              }}
              required
            />
          </div>
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            New / Old *
          </label>
          {/* New/Old Indicator */}
          <div className="flex rounded-xl bg-slate-200 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                setForm({ ...form, isNew: true });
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
                setForm({ ...form, isNew: false });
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
          {errors.assetTag}
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            New Asset Tag{' '}
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              ({editNewAsset ? 'Editable' : 'Uneditable'})
            </span>
          </label>
          <div className="relative">
            <input
              className="form-input"
              value={form.newAssetTag}
              onChange={(e) => {
                if (editNewAsset) {
                  setForm({ ...form, newAssetTag: e.target.value });
                }
              }}
              placeholder="e.g. GS-OA-26-L0001"
              disabled={form.isNew === false}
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

              {form?.newAssetTag && editNewAsset && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({ ...form, newAssetTag: '' });
                  }}
                  className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear new asset tag"
                >
                  <X />
                </button>
              )}
            </div>
          </div>
        </div>
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Old Asset Tag
          </label>
          <input
            className="form-input"
            value={form.oldAssetTag}
            onChange={(e) => setForm({ ...form, oldAssetTag: e.target.value })}
            placeholder="e.g. GS-OA-26-L0001"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Hostname
            </label>
            <input
              className="form-input"
              value={form.hostname}
              onChange={(e) => setForm({ ...form, hostname: e.target.value })}
              placeholder="e.g. GSIT-001"
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Serial Number *
            </label>
            <input
              className="form-input"
              value={form.serialNumber}
              onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
              placeholder="e.g. SN-12345"
              required
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Purchase Price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-input"
              value={form.purchasePrice}
              onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
            />
          </div>
          {/*  Date Purchased */}
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Purchase Date
            </label>
            <div className="relative w-full">
              <MUIDatePicker
                name="datePurchased"
                value={form.datePurchased}
                onChange={(value) => {
                  setForm({
                    ...form,
                    datePurchased: value ? dayjs(value).toISOString() : null,
                  });
                }}
              />

              {form.datePurchased && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      datePurchased: null,
                    });
                  }}
                  className="absolute top-1/2 right-10 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear date"
                >
                  <X />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Deployed By
            </label>
            <SearchableDropdown
              label="Employees"
              placeholder="e.g. John Doe"
              data={employees.map((emp) => ({
                ...emp,
                name: `${emp.firstName} ${emp.middleName ? `${emp.middleName[0]}. ` : ''}${emp.lastName}`,
              }))}
              value={form.deployedBy || null}
              onChange={(value: number | null) => setForm({ ...form, deployedBy: value })}
            />
          </div>

          {/*  Date Purchased */}
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Date Deployed
            </label>
            <div className="relative w-full">
              <MUIDatePicker
                name="dateDeployed"
                value={form.dateDeployed}
                onChange={(value) => {
                  setForm({
                    ...form,
                    dateDeployed: value ? dayjs(value).toISOString() : null,
                  });
                }}
              />

              {form.dateDeployed && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      dateDeployed: null,
                    });
                  }}
                  className="absolute top-1/2 right-10 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear date"
                >
                  <X />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Assigned To
            </label>
            <SearchableDropdown
              label="Employees"
              placeholder="e.g. John Doe"
              data={employees.map((emp) => ({
                ...emp,
                name: `${emp.firstName} ${emp.middleName ? `${emp.middleName[0]}. ` : ''}${emp.lastName}`,
              }))}
              value={form.assignedTo || null}
              onChange={(value: number | null) => setForm({ ...form, assignedTo: value })}
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Invoice No
            </label>
            <input
              className="form-input"
              value={form.invoiceNo}
              onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
              placeholder="e.g. S0FP3900C0G10"
            />
          </div>

          {/* Warranty Expiry */}
          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Warranty Expiry
            </label>
            <div className="relative w-full">
              <MUIDatePicker
                name="warrantyExpiry"
                value={form.warrantyExpiry}
                onChange={(value) => {
                  setForm({
                    ...form,
                    warrantyExpiry: value ? dayjs(value).toISOString() : null,
                  });
                }}
              />

              {form.warrantyExpiry && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      warrantyExpiry: null,
                    });
                  }}
                  className="absolute top-1/2 right-10 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear date"
                >
                  <X />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              className="mb-1 block text-xs font-bold tracking-wider uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Asset Condition
            </label>

            <NormalDropdown
              label="Asset Condition"
              placeholder="Select Condition"
              data={CONDITION_LIST}
              value={form.assetCondition || ''}
              onChange={(value: string | null) => {
                setForm({
                  ...form,
                  assetCondition: value,
                });
              }}
              required
            />
          </div>
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Description
          </label>
          <textarea
            className="form-input resize-none"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description of the asset..."
          />
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Remarks
          </label>
          <textarea
            className="form-input resize-none"
            rows={3}
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            placeholder="Deployment locations, user logs, physical conditions, etc."
          />
        </div>
      </div>

      {/* Modal Footer */}
      <div
        className="mt-4 flex items-center justify-end gap-3 pt-2"
        style={{ borderTop: 'solid 1px', borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => handleClose()}
          className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-75 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {isLoading ? (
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
