import { Loader2, Search } from 'lucide-react';
import { useState } from 'react';
import { useLibrariesContext } from '../../../../contexts/LibrariesContext';
import '../../../../App.css';
import { useUserContext } from '../../../../contexts/UserContext';
import SearchableDropdown from '../../../textfields/searchable-dropdown';
import NormalDropdown from '../../../textfields/normal-dropdown';

interface EmployeesFilterModalProps {
  isLoading?: boolean;
  handleClose: () => void;
  handleSet: React.Dispatch<
    React.SetStateAction<{
      searchTerm: string;
      selectedDepartment: string;
      selectedPosition: string;
      selectedOffice: string;
      selectedStatus: string;
    }>
  >;
}

export default function EmployeesFilterModal({
  isLoading = false,
  handleClose,
  handleSet,
}: EmployeesFilterModalProps) {
  const { user } = useUserContext();
  const { departments, positions, offices } = useLibrariesContext();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(null);
  const [positionFilter, setPositionFilter] = useState(null);
  const [officeFilter, setOfficeFilter] = useState(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    handleSet({
      searchTerm: search,
      selectedStatus: statusFilter,
      selectedDepartment: departmentFilter,
      selectedPosition: positionFilter,
      selectedOffice: officeFilter,
    });

    handleClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-4">
        <div className="relative flex-1">
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Search
          </label>
          <div className="pointer-events-none absolute inset-y-10 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by first name, last name, middle name, suffix..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Department
          </label>
          <SearchableDropdown
            label="Departments"
            placeholder="Select Department"
            data={[{ id: '', name: 'All Departments' }, ...departments]}
            value={departmentFilter || null}
            onChange={(value: number | null) => {
              setDepartmentFilter(value);
            }}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Tenant
          </label>
          <SearchableDropdown
            label="Office"
            placeholder="Select Office"
            data={[{ id: '', name: 'All Office' }, ...offices]}
            value={officeFilter || null}
            onChange={(value: number | null) => {
              setOfficeFilter(value);
            }}
          />
        </div>

        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Tenant
          </label>
          <SearchableDropdown
            label="Positions"
            placeholder="Select Positions"
            data={[{ id: '', name: 'All Positions' }, ...positions]}
            value={positionFilter || null}
            onChange={(value: number | null) => {
              setPositionFilter(value);
            }}
          />
        </div>
        <div>
          <label
            className="mb-1 block text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Status *
          </label>

          <NormalDropdown
            label="Status"
            placeholder="Select Status"
            data={['All Status', 'Active', 'Inactive']}
            value={statusFilter || ''}
            onChange={(value: string | null) => {
              setStatusFilter(value === 'ALL STATUS' ? 'all' : value);
            }}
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
            'Filter'
          )}
        </button>
      </div>
    </form>
  );
}
