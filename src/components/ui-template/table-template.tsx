'use client';

import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import React from 'react';

export type Column<T> = {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  onClick?: (item: T) => void;
};

type DataTableProps<T> = {
  tableName: string;
  data: T[];
  columns: Column<T>[];
  page?: number;
  setPage?: React.Dispatch<React.SetStateAction<number>>;
  keyExtractor: (item: T) => string | number;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  isLoading: boolean;
  pagination?: object;
};

export default function TableTemplate<T>({
  tableName,
  data,
  columns,
  page,
  setPage,
  keyExtractor,
  emptyMessage = 'No records found.',
  emptyIcon,
  isLoading,
  pagination,
}: DataTableProps<T>) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="data-table w-full">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} className={column.headerClassName}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-600 dark:text-indigo-400" />
                    <span>Loading {tableName.toLowerCase()}...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-12 text-center"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <div className="flex flex-col items-center gap-2">
                    {emptyIcon}
                    <p className="text-sm">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={keyExtractor(item)}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.className}
                      onClick={(e) => {
                        if (column.onClick) {
                          e.stopPropagation();
                          column.onClick(item);
                        }
                      }}
                    >
                      {column.render
                        ? column.render(item)
                        : (item as Record<string, React.ReactNode>)[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination?.totalPages > 1 && (
        <div
          className="flex items-center justify-between border-t px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Showing {(page - 1) * pagination?.pageSize + 1}–
            {Math.min(page * pagination?.pageSize, data.length)} of {data.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded transition-all duration-200 disabled:opacity-30"
              style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: pagination?.totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-xs font-medium transition-all duration-200"
                style={
                  p === page
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'white',
                        border: '1px solid var(--accent)',
                      }
                    : { border: '1px solid var(--border)', color: 'var(--text-muted)' }
                }
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(pagination?.totalPages, p + 1))}
              disabled={page === pagination?.totalPages}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded transition-all duration-200 disabled:opacity-30"
              style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
