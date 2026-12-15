import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../utils/axiosInstance';
import { useState } from 'react';
import type { RoleFormData, RolesFields } from '../../../../types/roles';

interface EditRoleProps {
  initialData: RolesFields;
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  fetchData: () => void;
  handleClose: () => void;
  scrollUp: () => void;
}

export default function EditRoleModal({
  initialData,
  isLoading,
  setIsLoading,
  fetchData,
  handleClose,
  scrollUp,
}: EditRoleProps) {
  const [errors, setErrors] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<RoleFormData>({
    role: initialData.role ?? '',
    allowGradingSystem: initialData.allowGradingSystem ?? false,
    allowInventorySystemView: initialData.allowInventorySystemView ?? false,
    allowInventorySystemAccess: initialData.allowInventorySystemAccess ?? false,
    allowInventorySystemAdd: initialData.allowInventorySystemAdd ?? false,
    allowInventorySystemEdit: initialData.allowInventorySystemEdit ?? false,
    allowInventorySystemDelete: initialData.allowInventorySystemDelete ?? false,
    allowInventorySystemVoid: initialData.allowInventorySystemVoid ?? false,
    allowInventorySystemViewAuditTrail: initialData.allowInventorySystemViewAuditTrail ?? false,
    allowRequestForPurchaseAccess: initialData.allowRequestForPurchaseAccess ?? false,
    allowRequestForPurchaseAdd: initialData.allowRequestForPurchaseAdd ?? false,
    allowRequestForPurchaseEdit: initialData.allowRequestForPurchaseEdit ?? false,
    allowRequestForPurchaseDelete: initialData.allowRequestForPurchaseDelete ?? false,
    allowRequestForPurchaseCancel: initialData.allowRequestForPurchaseCancel ?? false,
    allowRequestForPurchasePost: initialData.allowRequestForPurchasePost ?? false,
    allowRequestForPurchaseSendEmail: initialData.allowRequestForPurchaseSendEmail ?? false,
    allowFixedAssetAccess: initialData.allowFixedAssetAccess ?? false,
    allowFixedAssetAdd: initialData.allowFixedAssetAdd ?? false,
    allowFixedAssetEdit: initialData.allowFixedAssetEdit ?? false,
    allowFixedAssetDelete: initialData.allowFixedAssetDelete ?? false,
    allowFixedAssetCancel: initialData.allowFixedAssetCancel ?? false,
    allowFixedAssetPost: initialData.allowFixedAssetPost ?? false,
    allowFixedAssetSendEmail: initialData.allowFixedAssetSendEmail ?? false,
    allowUMAccess: initialData.allowUMAccess ?? false,
    allowUMAdd: initialData.allowUMAdd ?? false,
    allowUMEdit: initialData.allowUMEdit ?? false,
    allowUMDelete: initialData.allowUMDelete ?? false,
    allowLibrariesAccess: initialData.allowLibrariesAccess ?? false,
    allowLibrariesAdd: initialData.allowLibrariesAdd ?? false,
    allowLibrariesEdit: initialData.allowLibrariesEdit ?? false,
    allowLibrariesDelete: initialData.allowLibrariesDelete ?? false,
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.role.trim()) e.role = 'Role is required';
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
      await axiosInstance.put(`/roles/updateRole/${initialData?.id}`, form);

      fetchData();
      handleClose();
    } catch (err: { message: string } | unknown) {
      setFormError((err as { message: string }).message || 'Failed to save Role');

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
            Role Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. superadmin"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
          {errors?.role && <p className="mt-0.5 text-xs text-red-500">{errors?.role}</p>}
        </div>

        {/* Permissions */}
        <div className="col-span-2">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Permissions
          </label>
          <div
            className="rounded-xl border p-4"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--bg-sidebar)' }}
          >
            {/* Grading System Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Grading System
              </h6>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowGradingSystem}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowGradingSystem: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
              </div>
            </div>

            {/* Inventory System Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Inventory System
              </h6>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemAccess}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemAccess: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemView}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemView: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  View
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemAdd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemAdd: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Add
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemEdit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemEdit: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Edit
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemDelete}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemDelete: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Delete
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemVoid}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemVoid: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Void
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowInventorySystemViewAuditTrail}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowInventorySystemViewAuditTrail: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  View Audit Trail
                </label>
              </div>
            </div>

            {/* Request for Purchase Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Request for Purchase
              </h6>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowRequestForPurchaseAccess}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowRequestForPurchaseAccess: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowRequestForPurchaseAdd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowRequestForPurchaseAdd: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Add
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowRequestForPurchaseEdit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowRequestForPurchaseEdit: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Edit
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowRequestForPurchaseDelete}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowRequestForPurchaseDelete: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Delete
                </label>
              </div>
            </div>

            {/* Fixed Asset Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Fixed Asset
              </h6>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetAccess}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetAccess: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetAdd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetAdd: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Add
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetEdit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetEdit: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Edit
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetDelete}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetDelete: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Delete
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetCancel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetCancel: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Cancel
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetPost}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetPost: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Post
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowFixedAssetSendEmail}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowFixedAssetSendEmail: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Send Email
                </label>
              </div>
            </div>

            {/* User Management Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                User Management
              </h6>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowUMAccess}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowUMAccess: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowUMAdd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowUMAdd: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Add
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowUMEdit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowUMEdit: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Edit
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowUMDelete}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowUMDelete: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Delete
                </label>
              </div>
            </div>

            {/* Libraries Permissions */}
            <div className="mb-4">
              <h6 className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Libraries
              </h6>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowLibrariesAccess}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowLibrariesAccess: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Access
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowLibrariesAdd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowLibrariesAdd: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Add
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowLibrariesEdit}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowLibrariesEdit: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Edit
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.allowLibrariesDelete}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        allowLibrariesDelete: e.target.checked || false,
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                  />
                  Delete
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-end gap-2">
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
            'Save'
          )}
        </button>
      </div>
    </form>
  );
}
