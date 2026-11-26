import { useId, type ReactNode } from 'react'
import { Save } from 'lucide-react'
import { InfoNote } from './page-patterns'

/** An introduction to separate onboarding workstreams, before either form opens. */
export function OnboardingWelcome({ icon, eyebrow, title, description, tracks, actions, error, note }: {
  icon: ReactNode
  eyebrow: string
  title: string
  description: string
  tracks: { icon: ReactNode; title: string; description: string }[]
  actions: ReactNode
  error?: ReactNode
  note: ReactNode
}) {
  const titleId = useId()
  const tracksId = useId()

  return <div className="mx-auto flex min-h-[calc(100svh-10rem)] w-full max-w-5xl flex-col justify-center gap-5 py-4 sm:py-8">
    <section aria-labelledby={titleId} className="mp-card overflow-hidden">
      <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <header className="min-w-0 p-6 sm:p-8 lg:p-10">
          <div aria-hidden="true" className="mb-6 grid h-14 w-14 place-items-center rounded-surface border border-brand-orange-200 bg-brand-orange-50 text-text-action">{icon}</div>
          <p className="text-label uppercase tracking-widest text-text-action">{eyebrow}</p>
          <h1 id={titleId} className="mt-3 max-w-sm text-h1 tracking-tight text-text-strong">{title}</h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-text-secondary">{description}</p>
        </header>
        <section aria-labelledby={tracksId} className="min-w-0 border-t border-border-default p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
          <h2 id={tracksId} className="text-sm font-semibold text-text-strong">What you’ll complete</h2>
          <ol className="mt-2 divide-y divide-border-default">
            {tracks.map((track, index) => <li key={track.title} className="flex min-w-0 gap-4 py-5 last:pb-0">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-surface-canvas text-text-action">{track.icon}</span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-text-secondary">Step {index + 1}</p>
                <h3 className="mt-1 font-semibold text-text-strong">{track.title}</h3>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{track.description}</p>
              </div>
            </li>)}
          </ol>
        </section>
      </div>
      <footer className="border-t border-border-default bg-surface-canvas px-6 py-5 sm:px-8 lg:px-10">
        {error && <div className="mb-4">{error}</div>}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Save size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-text-secondary" />
            <div>
              <p className="text-sm font-semibold text-text-strong">Go at your own pace</p>
              <p className="mt-1 text-sm leading-5 text-text-secondary">Save drafts and return when you’re ready.</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col sm:flex-row">{actions}</div>
        </div>
      </footer>
    </section>
    <div className="text-left"><InfoNote>{note}</InfoNote></div>
  </div>
}
