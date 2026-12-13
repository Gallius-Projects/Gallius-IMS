import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../utils/axiosInstance';
import { useState } from 'react';
import type { SupplierFormData, SuppliersFields } from '../../../../types/suppliers';

interface EditSupplierProps {
  initialData: SuppliersFields;
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  fetchData: () => void;
  handleClose: () => void;
  scrollUp: () => void;
}

export default function EditSupplierModal({
  initialData,
  isLoading,
  setIsLoading,
  fetchData,
  handleClose,
  scrollUp,
}: EditSupplierProps) {
  const [errors, setErrors] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<SupplierFormData>({
    name: initialData?.name ?? '',
    contactPerson: initialData?.contactPerson ?? '',
    contactNumber: initialData?.contactNumber ?? '',
    email: initialData?.email ?? '',
    address: initialData?.address ?? '',
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Supplier is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsLoading(true);

    if (!validate()) {
      setIsLoading(false);
      return;
    }

    try {
      await axiosInstance.put(`/libraries/updateSupplier/${initialData?.id}`, form);

      fetchData();
      handleClose();
    } catch (err: { message: string } | unknown) {
      setFormError((err as { message: string }).message || 'Failed to save Supplier');

      scrollUp?.();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleFormSubmit}>
      {formError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {/* Name */}
        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Supplier Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. Columbia Technologies Inc"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors?.name && <p className="mt-0.5 text-xs text-red-500">{errors?.name}</p>}
        </div>
        {/* Contact Person */}
        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Contact Person
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. Juan Dela Cruz"
            value={form.contactPerson}
            onChange={(e) =>
              setForm({
                ...form,
                contactPerson: e.target.value,
              })
            }
          />
          {errors?.contactPerson && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.contactPerson}</p>
          )}
        </div>
        {/* Contact Number */}
        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Contact Number
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. 09123456789"
            value={form.contactNumber}
            onChange={(e) =>
              setForm({
                ...form,
                contactNumber: e.target.value,
              })
            }
          />
          {errors?.contactNumber && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.contactNumber}</p>
          )}
        </div>

        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Email
          </label>
          <input
            className="form-input mb-2"
            type="email"
            placeholder="e.g. sample.email@gallius.ph"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />
          {errors?.email && <p className="mt-0.5 text-xs text-red-500">{errors?.email}</p>}
        </div>

        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Address
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. 123 Main St"
            value={form.address}
            onChange={(e) =>
              setForm({
                ...form,
                address: e.target.value,
              })
            }
          />
          {errors?.address && <p className="mt-0.5 text-xs text-red-500">{errors?.address}</p>}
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
            'Save Supplier'
          )}
        </button>
      </div>
    </form>
  );
}
