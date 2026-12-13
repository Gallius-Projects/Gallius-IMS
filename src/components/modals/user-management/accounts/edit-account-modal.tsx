import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import type { AccountFormData, AccountsFields } from '../../../../types/accounts';
import axiosInstance from '../../../../utils/axiosInstance';
import SearchableDropdown from '../../../textfields/searchable-dropdown';
import '../../../../App.css';
import axios from 'axios';

interface EditAccountModalProps {
  initialData: AccountsFields;
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  fetchData?: () => void;
  handleClose: () => void;
  scrollUp?: () => void;
}

export default function EditAccountModal({
  initialData,
  isLoading = false,
  setIsLoading,
  fetchData = () => {},
  handleClose,
  scrollUp,
}: EditAccountModalProps) {
  const { employees, roles } = useLibrariesContext();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<AccountFormData>({
    username: initialData?.username ?? '',
    employeeId: initialData?.employeeId ?? null,
    roleId: initialData?.roleId ?? null,
    status: initialData?.status ?? true,
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.username.trim()) e.name = 'Username is required';
    if (!form.employeeId) e.employeeId = 'Employee is required';
    if (!form.roleId) e.roleId = 'Role is required';
    if (form.password !== confirmPassword) {
      e.password = `Password doesn't match`;
      e.confirmPassword = `Password doesn't match`;
    }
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
      await axiosInstance.put(`/accounts/updateAccount/${initialData?.uuid}`, form);
      handleClose();

      fetchData();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || 'Failed to add Account.');
      } else {
        setFormError('An unexpected error occurred.');
      }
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

      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Username
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. john.doe"
            value={form.username}
            onChange={(e) =>
              setForm({
                ...form,
                username: e.target.value,
              })
            }
          />
          {errors?.username && <p className="mt-0.5 text-xs text-red-500">{errors?.username}</p>}
        </div>

        {/* Role */}
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Role
          </label>
          <SearchableDropdown
            label="Role"
            placeholder="Select Role"
            data={roles.map((role) => ({
              ...role,
              name: role.role,
            }))}
            value={form.roleId}
            onChange={(value) =>
              setForm({
                ...form,
                roleId: value,
              })
            }
            required
          />
          {errors?.role && <p className="mt-0.5 text-xs text-red-500">{errors?.role}</p>}
        </div>

        {/* Employee */}
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Employee Assigned
          </label>
          <SearchableDropdown
            label="Employees"
            placeholder="e.g. John Doe"
            data={employees.map((emp) => ({
              ...emp,
              name: `${emp.firstName} ${emp.middleName ? `${emp.middleName[0]}. ` : ''}${emp.lastName}`,
            }))}
            value={form.employeeId || null}
            onChange={(value: number | null) => setForm({ ...form, employeeId: value })}
            required
          />
          {errors?.employeeId && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.employeeId}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Password
          </label>
          <div className="relative">
            <input
              className="form-input mb-2"
              type={showPassword ? 'text' : 'password'}
              placeholder="**********"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
            />

            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              <span className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                {showPassword ? (
                  <EyeOff className="h-4.5 w-4.5" />
                ) : (
                  <Eye className="h-4.5 w-4.5" />
                )}
              </span>
            </button>
          </div>
          {errors?.password && <p className="mt-0.5 text-xs text-red-500">{errors?.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              className="form-input mb-2"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="*********"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
              <span className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                {showConfirmPassword ? (
                  <EyeOff className="h-4.5 w-4.5" />
                ) : (
                  <Eye className="h-4.5 w-4.5" />
                )}
              </span>
            </button>
          </div>
          {errors?.confirmPassword && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.confirmPassword}</p>
          )}
        </div>

        {/* Status */}
        <div className="col-span-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Status
          </label>

          <div className="flex rounded-xl bg-slate-200 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                setForm({ ...form, status: true });
              }}
              aria-pressed={form.status}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                form.status
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Active
            </button>

            <button
              type="button"
              onClick={() => {
                setForm({ ...form, status: false });
              }}
              aria-pressed={!form.status}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                !form.status
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Inactive
            </button>
          </div>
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
            'Save Changes'
          )}
        </button>
      </div>
    </form>
  );
}
