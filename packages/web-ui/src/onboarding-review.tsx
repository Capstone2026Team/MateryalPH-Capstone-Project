import { Button } from './button'
import { ChecklistPanel, verificationChecklist, type ChecklistRequirement } from './verification-checklist'

export function OnboardingReview({ requirements, summaries, onReview, busy = false }: {
  requirements: ChecklistRequirement[]
  summaries: Record<string, string>
  onReview: (key: string) => void
  busy?: boolean
}) {
  return <ChecklistPanel title="Verification checklist" items={verificationChecklist(requirements)} embedded
    renderSummary={item => summaries[item.key]}
    renderAction={item => {
      if (item.key === 'commission_terms' || item.key === 'privacy_acknowledgement') return null
      return <Button variant="quiet" disabled={busy} onClick={() => onReview(item.requirements[0]!.key)} aria-label={`Review ${item.label}`}>Review</Button>
    }} />
}
