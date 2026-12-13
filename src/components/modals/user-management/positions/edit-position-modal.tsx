import { AlertCircle, Loader2, Pencil, PencilOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useUserContext } from '../../../../contexts/UserContext';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import type { PositionFormData } from '../../../../types/Positions';
import axiosInstance from '../../../../utils/axiosInstance';
import SearchableDropdown from '../../../textfields/searchable-dropdown';
import '../../../../App.css';
import axios from 'axios';

interface EditPositionModalProps {
  initialData: PositionFormData;
  isLoading?: boolean;
  setisLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
  fetchPositions?: () => void;
  scrollUp?: () => void;
}

export default function EditPositionModal({
  initialData,
  isLoading = false,
  setisLoading,
  handleClose,
  fetchPositions = () => {},
  scrollUp,
}: EditPositionModalProps) {
  const { user } = useUserContext();

  const { departments } = useLibrariesContext();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<PositionFormData>({
    name: initialData?.name ?? '',
    departmentId: initialData?.departmentId ?? null,
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.firstName = 'Position Name is required';
    if (!form.departmentId) e.department = 'Department is required';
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
      await axiosInstance.post('/positions/updatePosition', { ...form, updatedBy: user.uuid });
      handleClose();

      fetchPositions();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || 'Failed to add Position.');
      } else {
        setFormError('An unexpected error occurred.');
      }
      scrollUp?.();
    } finally {
      setisLoading(false);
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

      <div className="grid gap-4">
        {/* Position Name */}
        <div>
          <label
            className="mb-2 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Position Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. IT Specialist"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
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
