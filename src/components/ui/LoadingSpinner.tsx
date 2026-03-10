interface Props {
  fullScreen?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }

const LoadingSpinner = ({ fullScreen, size = 'md' }: Props) => {
  const spinner = (
    <div className={`animate-spin rounded-full border-2 border-surface-200 border-t-primary-500 ${sizes[size]}`} />
  )
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-surface-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full border-2 border-surface-700 border-t-primary-400 h-10 w-10" />
          <span className="text-surface-400 text-sm font-medium">Loading...</span>
        </div>
      </div>
    )
  }
  return spinner
}

export default LoadingSpinner