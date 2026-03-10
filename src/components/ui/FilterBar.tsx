import { X } from 'lucide-react'

export interface FilterOption {
  label: string
  value: string
}

export interface FilterConfig {
  key: string
  placeholder: string
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
}

interface Props {
  filters: FilterConfig[]
  onReset?: () => void
  className?: string
}

const FilterBar = ({ filters, onReset, className = '' }: Props) => {
  const hasActiveFilters = filters.some((f) => f.value !== '')

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {filters.map((filter) => (
        <div key={filter.key} className="relative">
          <select
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            className={`
              appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border transition-colors
              focus:outline-none focus:ring-1 focus:ring-primary-500/50
              ${
                filter.value
                  ? 'bg-primary-500/10 border-primary-500/40 text-primary-300'
                  : 'bg-surface-800 border-surface-600 text-surface-300 hover:border-surface-500'
              }
            `}
          >
            <option value="">{filter.placeholder}</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Custom dropdown arrow */}
          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            <svg
              className={`w-3.5 h-3.5 ${filter.value ? 'text-primary-400' : 'text-surface-500'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      ))}

      {/* Active filter badges */}
      {filters
        .filter((f) => f.value !== '')
        .map((f) => {
          const label = f.options.find((o) => o.value === f.value)?.label ?? f.value
          return (
            <span
              key={f.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-500/10 text-primary-400 border border-primary-500/20"
            >
              {label}
              <button
                onClick={() => f.onChange('')}
                className="hover:text-white transition-colors"
              >
                <X size={11} />
              </button>
            </span>
          )
        })}

      {/* Reset all */}
      {hasActiveFilters && onReset && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-surface-400 hover:text-white hover:bg-surface-700 border border-surface-700 transition-colors"
        >
          <X size={11} /> Clear all
        </button>
      )}
    </div>
  )
}

export default FilterBar