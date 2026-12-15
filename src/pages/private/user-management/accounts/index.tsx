import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Filter, X } from 'lucide-react';
import type { AccountsFields } from '../../../../types/accounts';
import { StatusBadge } from '../../../../components/ui/Badge';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import { useUserContext } from '../../../../contexts/UserContext';
import AddAccountModal from '../../../../components/modals/user-management/accounts/add-account-modal';
import EditAccountModal from '../../../../components/modals/user-management/accounts/edit-account-modal';
import dayjs from 'dayjs';
import axiosInstance from '../../../../utils/axiosInstance';
import AccountsFilterModal from '../../../../components/modals/user-management/roles/accounts-filter-modal';

export function AccountsPage() {
  const { user, isAuthenticated } = useUserContext();

  const [accounts, setAccounts] = useState<AccountsFields>([]);
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(1);
  const [editingAccount, setEditingAccount] = useState<AccountsFields | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [openFilter, setOpenFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingAccount(null);
    setAddModalOpen(true);
  };

  const handleEdit = (account: AccountsFields) => {
    setEditingAccount(account);
    setEditModalOpen(true);
  };

  const fetchAccounts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axiosInstance.get('/accounts/getAllAccounts', {
        params: {
          search,
          status: statusFilter,
        },
      });

      setAccounts(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch accounts error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchAccounts();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchAccounts, isAuthenticated]);

  const columns: Column<AccountsFields>[] = [
    {
      key: 'username',
      header: 'Username',
      render: (account) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {account.username}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (account) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {account?.role?.role}
        </span>
      ),
    },
    {
      key: 'employee',
      header: 'Owner',
      render: (account) => (
        <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          {account?.employee
            ? `${account?.employee?.firstName} ${account?.employee?.lastName}`
            : '--'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (account) => <StatusBadge status={account?.status} size="sm" />,
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (account) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {account?.createdAt ? dayjs(account?.createdAt).format('YYYY-MM-DD HH:mm:ss A') : '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (account) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {account?.updatedAt ? dayjs(account?.updatedAt).format('YYYY-MM-DD HH:mm:ss A') : '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center flex items-center justify-center',
      className: 'text-center',
      render: (account) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowUMEdit && (
            <button
              onClick={() => handleEdit(account)}
              title="Edit Account"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowUMDelete && (
            <button
              onClick={() => setDeleteConfirmId(account.id)}
              title="Delete Account"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">{accounts.length} total accounts registered</p>
        </div>
        <button onClick={handleAdd} className="btn-primary shrink-0">
          <Plus size={16} />
          Add Account
        </button>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex w-full flex-wrap items-center justify-end gap-4">
          {statusFilter !== 'all' && (
            <button
              onClick={() => {
                setStatusFilter('all');
              }}
              className="h-full cursor-pointer"
            >
              <div className="flex w-full items-center justify-center gap-1">
                <X className="h-3 w-3 text-slate-400" />
                <span className="text-[10px]">Clear Filter</span>
              </div>
            </button>
          )}
          <button onClick={() => setOpenFilter(true)} className="btn-primary shrink-0 bg-amber-200">
            <Filter className="h-3.5 w-3.5" />
            Open Filter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="Accounts"
          columns={columns}
          data={accounts}
          keyExtractor={(account) => account.id}
          emptyMessage="No accounts found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      <Modal
        isOpen={openFilter}
        onClose={() => setOpenFilter(false)}
        title="Accounts Filter"
        size="sm"
        scrollUp={scrollUp}
      >
        <AccountsFilterModal
          isLoading={isLoading}
          handleClose={() => setOpenFilter(false)}
          handleSet={(e: { searchTerm: string; selectedStatus: string }) => {
            setSearch(e.searchTerm);
            setStatusFilter(e.selectedStatus);

            setPage(1);
          }}
        />
      </Modal>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Account"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddAccountModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchAccounts}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Account"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditAccountModal
          initialData={editingAccount}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchAccounts}
          handleClose={() => setEditModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Delete"
        size="sm"
        scrollUp={scrollUp}
      >
        <div className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {accounts.find((a) => a.id === deleteConfirmId)?.firstName}
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-ghost">
              Cancel
            </button>
            <button className="btn-danger">
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
