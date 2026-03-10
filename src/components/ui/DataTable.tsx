import LoadingSpinner from './LoadingSpinner'
import EmptyState from './EmptyState'

interface Column<T> {
  key: string
  header: string
  render: (row: T) => React.ReactNode
  className?: string
}

interface Props<T> {
  columns: Column<T>[]
  data: T[]
  loading?: boolean
  keyExtractor: (row: T) => string
}

function DataTable<T>({ columns, data, loading, keyExtractor }: Props<T>) {
  if (loading) return (
    <div className="flex justify-center py-12">
      <LoadingSpinner />
    </div>
  )
  if (!data.length) return <EmptyState />

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-700">
            {columns.map((col) => (
              <th key={col.key} className={`text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-800">
          {data.map((row) => (
            <tr key={keyExtractor(row)} className="hover:bg-surface-800/50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className={`py-3 px-4 text-surface-300 ${col.className || ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable