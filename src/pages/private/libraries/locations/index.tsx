import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';
import type { Column } from '../../../../components/ui-template/table-template';
import TableTemplate from '../../../../components/ui-template/table-template';
import type { LocationsFields } from '../../../../types/locations';
import AddLocationModal from '../../../../components/modals/libraries/locations/add-location-modal';
import EditLocationModal from '../../../../components/modals/libraries/locations/edit-location-modal';
import dayjs from 'dayjs';
import axiosInstance from '../../../../utils/axiosInstance';
import { useUserContext } from '../../../../contexts/UserContext';

export function LocationsPage() {
  const { user, isAuthenticated } = useUserContext();

  const [locations, setLocations] = useState<LocationsFields>([]);

  const [search, setSearch] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [editingLocation, setEditingLocation] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [scrollUp, setScrollUp] = useState(false);

  const handleAdd = () => {
    setEditingLocation(null);
    setAddModalOpen(true);
  };

  const handleEdit = (location: LocationsFields) => {
    setEditingLocation(location);
    setEditModalOpen(true);
  };

  const fetchLocations = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await axiosInstance.get('/libraries/getAllLocations', {
        params: {
          search,
        },
      });

      setLocations(response.data);
    } catch (err: { message: string } | unknown) {
      console.error('Fetch Locations error:', err);
      setError(
        (err as { message: string }).message ||
          'Could not connect to the database. Make sure MySQL is running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  const columns: Column<LocationsFields>[] = [
    {
      key: 'name',
      header: 'Location Name',
      render: (location) => (
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {location.name}
          </p>
        </div>
      ),
    },
    {
      key: 'abbreviation',
      header: 'Abbreviation',
      render: (location) => (
        <span className="font-mono text-sm font-semibold" style={{ color: 'var(--accent)' }}>
          {location.abbreviation}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (location) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {dayjs(location.createdAt).format('YYYY-MM-DD HH:mm:ss A')}
          </p>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated At',
      render: (location) => (
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {location?.updatedAt
              ? dayjs(location?.updatedAt).format('YYYY-MM-DD HH:mm:ss A')
              : '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center',
      render: (asset) => (
        <div className="flex items-center justify-center gap-2">
          {user?.role?.allowLibrariesEdit && (
            <button
              onClick={() => handleEdit(asset)}
              title="Edit asset"
              className="table-action-btn cursor-pointer"
            >
              <Pencil size={14} />
            </button>
          )}

          {user?.role?.allowLibrariesDelete && (
            <button
              onClick={() => setDeleteConfirmId(asset.id)}
              title="Delete asset"
              className="table-action-btn delete cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (isAuthenticated) {
      const delayDebounceFn = setTimeout(() => {
        fetchLocations();
      }, 300); // Debounce search
      return () => clearTimeout(delayDebounceFn);
    }
  }, [fetchLocations, isAuthenticated]);

  const handleDeleteConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await axiosInstance.delete(`/libraries/deleteLocation/${deleteConfirmId}`);

      fetchLocations();
      setDeleteConfirmId(null);
    } catch (err: { message: string } | unknown) {
      setError((err as { message: string }).message || 'Failed to delete location');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title">Locations</h1>
          <p className="page-subtitle">{locations.length} total locations registered</p>
        </div>

        {user?.role?.allowLibrariesAdd && (
          <button onClick={handleAdd} className="btn-primary shrink-0">
            <Plus size={16} />
            Add Location
          </button>
        )}
      </div>
      {/* Filters */}
      {/* <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1 border-2">
          <Search
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="form-input pl-9"
            placeholder="Search by name, tag, serial, assignee..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={14} style={{ color: 'var(--text-muted)' }} />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-32"
          >
            <option value="">All Status</option>
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={locationFilter}
            onChange={(e) => {
              setlocationFilter(e.target.value);
              setPage(1);
            }}
            className="form-select w-36"
          >
            <option value="">All locations</option>
            {locations.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div> */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by location name or abbreviation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pr-4 pl-9 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>
      {/* Table */}
      <div className="card overflow-hidden">
        <TableTemplate
          tableName="locations"
          columns={columns}
          data={locations}
          keyExtractor={(asset) => asset.id}
          emptyMessage="No locations found"
          emptyIcon={<Search size={28} style={{ opacity: 0.3 }} />}
        />
      </div>

      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Location"
        size="sm"
        scrollUp={scrollUp}
      >
        <AddLocationModal
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchLocations}
          handleClose={() => setAddModalOpen(false)}
          scrollUp={() => setScrollUp((prev) => (prev ? false : true))}
        />
      </Modal>
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Location"
        size="sm"
        scrollUp={scrollUp}
      >
        <EditLocationModal
          initialData={editingLocation}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          fetchData={fetchLocations}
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
              {locations.find((a) => a.id === deleteConfirmId)?.name}
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirmId(null)} className="btn-ghost">
              Cancel
            </button>
            <button onClick={handleDeleteConfirm} className="btn-danger">
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
