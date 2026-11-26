import type { ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'

export function OnboardingHeader({ brand, date, help, account }: {
  brand: ReactNode
  date: string
  help: ReactNode
  account: ReactNode
}) {
  return <header className="border-b border-border-default bg-surface-primary">
    <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-8 lg:grid-cols-[auto_auto_minmax(0,1fr)_auto] lg:gap-x-6">
      <div className="col-start-1 row-start-1 min-w-0">{brand}</div>
      <p aria-label="System date" className="col-span-2 col-start-1 row-start-2 flex items-center gap-2 border-t border-border-default pt-3 text-xs text-text-secondary lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:border-t-0 lg:pt-0">
        <CalendarDays size={14} aria-hidden="true" className="shrink-0" />{date}
      </p>
      <div className="col-start-2 row-start-1 flex min-w-0 items-center gap-2 sm:gap-3 lg:col-start-4">
        {help}
        <div className="border-l border-border-default pl-2 sm:pl-3">{account}</div>
      </div>
    </div>
  </header>
}
