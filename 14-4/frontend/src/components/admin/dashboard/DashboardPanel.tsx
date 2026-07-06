import type { ReactNode } from 'react'

interface DashboardPanelProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

const DashboardPanel = ({ title, description, children, className = '' }: DashboardPanelProps) => {
  return (
    <section
      className={`rounded-lg border border-black/10 bg-white p-4 sm:p-5 dark:border-white/10 dark:bg-black ${className}`.trim()}
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-black dark:text-white">{title}</h2>
        {description ? <p className="mt-1 text-xs text-black/45 dark:text-white/45">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

export default DashboardPanel
