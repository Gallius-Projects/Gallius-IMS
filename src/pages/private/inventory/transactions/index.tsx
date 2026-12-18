import { useState, useMemo, useCallback, useEffect } from 'react';
import { ArrowLeftRight, Search, Filter } from 'lucide-react';
import type { InventoryLogs } from '../../../../types/inventoryLogs';
import axiosInstance from '../../../../utils/axiosInstance';
import type { Pagination } from '../../../../types/pagination';
import { useUserContext } from '../../../../contexts/UserContext';

const ACTION_COLORS: Record<string, string> = {
  SPARE: '#8B5CF6',
  DEPLOYED: '#3B82F6',
  RETURNED: '#10B981',
  DONATED: '#F59E0B',
  DISPOSED: '#EF4444',
  MAINTENANCE: '#F97316',
  // UPDATED: '#6B7280',
  DELETED: '#EF4444',
};

const ACTION_BG: Record<string, string> = {
  SPARE: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  DEPLOYED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  RETURNED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  DONATED: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  DISPOSED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  MAINTENANCE: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  // UPDATED: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  DELETED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const ALL_ACTIONS = [
  'SPARE',
  'DEPLOYED',
  'RETURNED',
  'DONATED',
  'DISPOSED',
  'MAINTENANCE',
  // 'UPDATED',
  'DELETED',
];

const PAGE_SIZE = 10;

export function TransactionsPage() {
  const { isAuthenticated } = useUserContext();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);

  const [transactions, setTransactions] = useState<InventoryLogs>([]);

  const [pagination, setPagination] = useState<Pagination>();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch Items callback
  const fetchAssets = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/assets/getAllTransactions', {
        params: {
          requestedPage: page,
          limit: PAGE_SIZE,
          search,
          actionCode: actionFilter,
        },
      });

      console.log(response);

      setTransactions(response.data.data);
      setPagination(response.data.pagination);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch assets error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, page, actionFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchAssets();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchAssets, isAuthenticated]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        t?.updatedItem?.name.toLowerCase().includes(q) ||
        t?.updatedItem?.newAssetTag.toLowerCase().includes(q) ||
        t?.updatedItem?.oldAssetTag.toLowerCase().includes(q) ||
        t?.updatedItem?.remarks.toLowerCase().includes(q) ||
        t?.involvedUser?.employee?.employeeId?.includes(q) ||
        t?.involvedUser?.employee?.firstName?.toLowerCase().includes(q) ||
        t?.involvedUser?.employee?.lastName?.toLowerCase().includes(q) ||
        t?.involvedUser?.employee?.middleName?.toLowerCase().includes(q) ||
        t?.involvedUser?.employee?.suffix?.toLowerCase().includes(q);
      const matchAction = !actionFilter || t.actionCode === actionFilter;
      return matchSearch && matchAction;
    });
  }, [transactions, search, actionFilter]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, InventoryLogs[]> = {};
    filtered.forEach((t) => {
      const date = new Date(t.updatedAt).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="page-title">Activity Log</h1>
        <p className="page-subtitle">{transactions.length} total transactions recorded</p>
      </div>

      {/* Filters */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 py-2 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:text-white"
            style={{
              backgroundColor: 'var(--bg-secondary)',
            }}
            placeholder="Search by asset name, tag, notes, or performer..."
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} style={{ color: 'var(--text-muted)' }} />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="form-select w-40"
          >
            <option value="">All Actions</option>
            {ALL_ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a.charAt(0) + a.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {['SPARE', 'DEPLOYED', 'DONATED', 'DISPOSED'].map((action) => (
          <div key={action} className="card p-4">
            <div className="mb-1 flex items-center gap-2">
              <div
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: ACTION_COLORS[action] }}
              />
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {action.charAt(0) + action.slice(1).toLowerCase()}
              </p>
            </div>
            <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {transactions.filter((t) => t.actionCode === action).length}
            </p>
          </div>
        ))}
      </div>

      {/* Timeline grouped by date */}
      {Object.keys(grouped).length === 0 ? (
        <div
          className="card flex flex-col items-center gap-3 p-10"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeftRight size={36} style={{ opacity: 0.3 }} />
          <p className="text-sm">No transactions match your filters.</p>
        </div>
      ) : (
        Object.entries(grouped).map(([date, txns]) => (
          <div key={date}>
            <div className="mb-3 flex items-center gap-3">
              <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
              <p
                className="rounded-full px-2 py-1 text-xs font-semibold"
                style={{ color: 'var(--text-muted)', backgroundColor: 'var(--bg-secondary)' }}
              >
                {date}
              </p>
              <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
            </div>

            <div className="space-y-2">
              {txns.map((txn) => (
                <div
                  key={txn.id}
                  className="card flex items-start gap-4 p-4 transition-all duration-200 hover:border-purple-200 dark:hover:border-purple-900"
                >
                  {/* Action badge */}
                  <div className="mt-0.5 shrink-0">
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-bold ${ACTION_BG[txn.actionCode] || ACTION_BG.UPDATED}`}
                    >
                      {txn.actionCode}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {txn?.updatedItem?.name}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(txn.updatedAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="mt-0.5 flex items-center gap-3">
                      <span
                        className="font-mono text-[10px] font-semibold"
                        style={{ color: 'var(--accent)' }}
                      >
                        {txn?.updatedItem?.newAssetTag}
                        {txn?.updatedItem?.oldAssetTag}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        by {txn?.involvedUser && `${txn?.involvedUser?.employee?.firstName}`}
                      </span>
                    </div>
                    {txn.activity && (
                      <p className="mt-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {txn.activity}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
