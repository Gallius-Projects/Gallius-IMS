import { ChevronDown, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function NormalDropdown({
  label,
  data = [],
  value,
  onChange,
  placeholder = 'Select',
  required = false,
}: {
  label: string;
  data: unknown[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder: string;
  required?: boolean;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [showOptions, setShowOptions] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowOptions(false);

        // if (!search) {
        //   setSearch('');
        // }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onFocus={() => setShowOptions(true)}
          onChange={() => {
            setShowOptions(true);
          }}
          required={required}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 font-[inherit] text-sm text-[var(--text-primary)] transition-all duration-200 ease-in-out outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />

        {/* Clear button */}
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 gap-2">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange(null);
              }}
              className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Toggle dropdown"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              // onChange(null);
              setShowOptions(!showOptions);
            }}
            className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Toggle dropdown"
          >
            <ChevronDown
              className={
                showOptions
                  ? 'h-4 w-4 rotate-180 transition-transform duration-300'
                  : 'h-4 w-4 transition-transform duration-300'
              }
            />
          </button>
        </div>
      </div>

      {showOptions && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
          {data.length > 0 ? (
            data.map((item: string) => (
              <button
                className="hover:shadow-b block w-full cursor-pointer px-3.5 py-2.5 text-left text-sm text-slate-900 hover:bg-slate-100 hover:shadow-md dark:text-white dark:hover:bg-slate-800"
                key={item}
                type="button"
                onClick={() => {
                  onChange(item.toUpperCase());

                  setShowOptions(false);
                }}
              >
                {item}
              </button>
            ))
          ) : (
            <div className="px-3.5 py-2.5 text-sm text-slate-500">
              No {label.toLowerCase()} found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
