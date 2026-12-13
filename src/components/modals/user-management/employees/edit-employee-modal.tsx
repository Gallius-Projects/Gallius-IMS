import { AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import type { EmployeeFormData, EmployeesFields } from '../../../../types/employees';
import axiosInstance from '../../../../utils/axiosInstance';
import SearchableDropdown from '../../../textfields/searchable-dropdown';
import '../../../../App.css';
import axios from 'axios';

interface EditEmployeeModalProps {
  initialData: EmployeesFields;
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  fetchData?: () => void;
  handleClose: () => void;
  scrollUp?: () => void;
}

export default function EditEmployeeModal({
  initialData,
  isLoading = false,
  setIsLoading,
  fetchData = () => {},
  handleClose,
  scrollUp,
}: EditEmployeeModalProps) {
  const { offices, departments, positions } = useLibrariesContext();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<EmployeeFormData>({
    employeeId: initialData?.employeeId ?? '',
    firstName: initialData?.firstName ?? '',
    lastName: initialData?.lastName ?? '',
    middleName: initialData?.middleName ?? '',
    suffix: initialData?.suffix ?? '',
    officeId: initialData?.officeId ?? null,
    departmentId: initialData?.departmentId ?? null,
    positionId: initialData?.positionId ?? null,
    status: initialData?.status ?? true,
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName) e.firstName = 'First Name is required';
    if (!form.lastName) e.lastName = 'Last Name is required';
    if (!form.officeId) e.office = 'Office is required';
    if (!form.departmentId) e.department = 'Department is required';
    if (!form.positionId) e.position = 'Position is required';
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
      await axiosInstance.put(`/employees/updateEmployee/${initialData?.id}`, form);

      fetchData();
      handleClose();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || 'Failed to add Employee.');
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

      <div className="grid grid-cols-2 gap-4">
        {/* Employee Number */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Employee Number *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. 123456"
            value={form.employeeId}
            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
          />
          {errors?.employeeId && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.employeeId}</p>
          )}
        </div>

        {/* First Name */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            First Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. John"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
          {errors?.firstName && <p className="mt-0.5 text-xs text-red-500">{errors?.firstName}</p>}
        </div>

        {/* Last Name */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Last Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. Doe"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
          {errors?.lastName && <p className="mt-0.5 text-xs text-red-500">{errors?.lastName}</p>}
        </div>

        {/* Middle Name */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Middle Name
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. John"
            value={form.middleName}
            onChange={(e) => setForm({ ...form, middleName: e.target.value })}
          />
          {errors?.middleName && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.middleName}</p>
          )}
        </div>

        {/* Suffix */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Suffix
          </label>
          <input
            className="form-input mb-2"
            type="text"
            placeholder="e.g. Jr."
            value={form.suffix || ''}
            onChange={(e) => setForm({ ...form, suffix: e.target.value })}
          />
          {errors?.suffix && <p className="mt-0.5 text-xs text-red-500">{errors?.suffix}</p>}
        </div>

        {/* Office */}

        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Office *
          </label>
          <SearchableDropdown
            label="Office"
            placeholder="Select Office"
            data={offices}
            value={form.officeId}
            onChange={(value) => {
              setForm({ ...form, officeId: value });
            }}
            required
          />
          {errors?.officeId && <p className="mt-0.5 text-xs text-red-500">{errors?.officeId}</p>}
        </div>

        {/* Department */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Department *
          </label>
          <SearchableDropdown
            label="Department"
            placeholder="Select Department"
            data={departments}
            value={form.departmentId}
            onChange={(value) => {
              setForm({ ...form, departmentId: value });
            }}
            required
          />
          {errors?.departmentId && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.departmentId}</p>
          )}
        </div>

        {/* Position */}
        <div>
          <label
            className="mb-1 block text-xs font-bold uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Position *
          </label>
          <SearchableDropdown
            label="Position"
            placeholder="Select Position"
            data={positions}
            value={form.positionId}
            onChange={(value) => {
              setForm({ ...form, positionId: value });
            }}
            required
          />
          {errors?.positionId && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.positionId}</p>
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
