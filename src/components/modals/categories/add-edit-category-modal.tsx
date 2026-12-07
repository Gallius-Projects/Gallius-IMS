import { AlertCircle, Loader2, X } from 'lucide-react';
import axiosInstance from '../../../utils/axiosInstance';
import { useEffect, useRef, useState } from 'react';
import type { CategoryFormData } from '../../../types/categories';
import { useLibrariesContext } from '../../../contexts/LibrariesContext';

interface AddEditCategoryProps {
  initialData: CategoryFormData;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onClose: () => void;
  fetchCategories: () => void;
}

export default function AddEditCategoryModal({
  initialData,
  setIsLoading,
  onClose,
}: AddEditCategoryProps) {
  const { fetchCategories } = useLibrariesContext();
  const modalRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    abbreviation: initialData?.abbreviation ?? '',
    quantity: initialData?.quantity ?? '',
  });

  const set = (field: string, value: string | number) => setForm((f) => ({ ...f, [field]: value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Category is required';
    if (!form.abbreviation.trim()) e.abbreviation = 'Abbreviation is required';
    if (!form.quantity) e.quantity = 'Quantity is required';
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

      onClose();

      const reloadCategories = async () => {
        try {
          await Promise.all([fetchCategories()]);
        } catch (error) {
          console.error('Failed to load asset form libraries:', error);
        }
      };

      reloadCategories();
    } catch (err: { message: string } | unknown) {
      setFormError((err as { message: string }).message || 'Failed to save asset item');
    } finally {
      setIsLoading(false);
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
      {formError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {/* Name */}
        <LabeledField label="Category Name *" error={errors?.name}>
          <input
            className="form-input"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Monitors"
            required
          />
        </LabeledField>

        {/* Abbreviation */}
        <LabeledField label="Abbreviation *" error={errors?.abbreviation}>
          <input
            className="form-input"
            value={form.abbreviation}
            onChange={(e) => set('abbreviation', e.target.value)}
            placeholder="e.g. MNT"
            required
          />
        </LabeledField>

        {/* Quantity */}

        <LabeledField label="Quantity *" error={errors?.quantity}>
          <input
            className="form-input"
            value={form.quantity}
            onChange={(e) => set('quantity', e.target.value)}
            placeholder="e.g. 10"
            required
          />
        </LabeledField>
      </div>
    </form>
  );
}
