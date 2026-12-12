import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../utils/axiosInstance';
import { useState } from 'react';
import type { CategoryFormData } from '../../../../types/categories';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';

interface AddCategoryProps {
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
  scrollUp: () => void;
}

export default function AddCategoryModal({
  isLoading,
  setIsLoading,
  handleClose,
  scrollUp,
}: AddCategoryProps) {
  const { fetchCategories } = useLibrariesContext();
  const [errors, setErrors] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<CategoryFormData>({
    name: '',
    abbreviation: '',
    quantity: null,
  });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Category is required';
    if (!form.abbreviation.trim()) e.abbreviation = 'Abbreviation is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsLoading(true);

    if (!validate()) return;

    try {
      await axiosInstance.post('/assets/addCategory', form);

      handleClose();

      const reloadCategories = async () => {
        try {
          await Promise.all([fetchCategories()]);
        } catch (error) {
          console.error('Failed to load asset form libraries:', error);
        }
      };

      reloadCategories();
    } catch (err: { message: string } | unknown) {
      setFormError((err as { message: string }).message || 'Failed to save category');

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
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Category Name *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. Monitor"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          {errors?.name && <p className="mt-0.5 text-xs text-red-500">{errors?.name}</p>}
        </div>

        {/* Abbreviation */}
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Abbreviation *
          </label>
          <input
            className="form-input mb-2"
            type="text"
            required
            placeholder="e.g. MON"
            value={form.abbreviation}
            onChange={(e) => setForm({ ...form, abbreviation: e.target.value.toUpperCase() })}
          />
          {errors?.abbreviation && (
            <p className="mt-0.5 text-xs text-red-500">{errors?.abbreviation}</p>
          )}
        </div>

        {/* Quantity */}
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Quantity
          </label>
          <input
            className="form-input mb-2"
            type="number"
            placeholder="e.g. 1"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          {errors?.quantity && <p className="mt-0.5 text-xs text-red-500">{errors?.quantity}</p>}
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
            'Save Category'
          )}
        </button>
      </div>
    </form>
  );
}
