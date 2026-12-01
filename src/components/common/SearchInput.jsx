import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * Reusable SearchInput Component
 * @param {string} value - Current search text
 * @param {Function} onChange - Search text change handler
 * @param {string} placeholder - Placeholder text
 * @param {Function} onClear - Optional custom clear handler
 * @param {string} className - Optional container styling
 */
export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'Search...',
  onClear,
  className = '',
}) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange({ target: { value: '' } });
    }
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <span className="pointer-events-none absolute left-3.5 text-gray-400">
        <Search className="h-4 w-4" />
      </span>

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-9 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
      />

      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
