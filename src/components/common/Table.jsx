import React from 'react';

/**
 * Reusable Table Component
 * @param {Array} columns - Array of column definitions: { key, title, render?: (val, row, index) => ReactNode, className?: string, width?: string }
 * @param {Array} data - Array of data objects
 * @param {boolean} isLoading - Loading state
 * @param {string} emptyMessage - Message to display when there are no records
 * @param {Function} onRowClick - Optional row click handler
 * @param {string} className - Optional container className
 */
export default function Table({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = 'No records found',
  onRowClick,
  className = '',
}) {
  return (
    <div className={`w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-700">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 border-b border-gray-200">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  className={`px-5 py-3.5 ${col.className || ''}`}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 font-normal">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-3 border-gray-200 border-t-emerald-600" />
                    <span className="text-sm">Loading records...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-base font-medium text-gray-700">{emptyMessage}</p>
                    <p className="text-xs text-gray-400">Try adjusting your search or filters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={row.id || rowIdx}
                  onClick={() => onRowClick && onRowClick(row, rowIdx)}
                  className={`transition-colors duration-150 hover:bg-gray-50 ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col, colIdx) => {
                    const value = col.key ? row[col.key] : undefined;
                    return (
                      <td
                        key={col.key || colIdx}
                        className={`px-5 py-4 whitespace-nowrap text-sm ${col.className || ''}`}
                      >
                        {col.render ? col.render(value, row, rowIdx) : value ?? '-'}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
