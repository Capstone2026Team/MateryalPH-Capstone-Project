import { Check, FileText, Loader2, Scan, Upload } from 'lucide-react'
import './upload-state.css'

/** A compact, accessible visual state for an upload action. */
export function UploadStateIcon({ state, size = 16 }: { state: 'idle' | 'uploading' | 'uploaded'; size?: number }) {
  if (state === 'uploading') return <Loader2 size={size} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
  if (state === 'uploaded') return <Check size={size} className="text-success-strong" aria-hidden="true" />
  return <Upload size={size} aria-hidden="true" />
}

export function DocumentScanProgress({ scanning, pairedId = false }: { scanning: boolean; pairedId?: boolean }) {
  return <div role="status" className="flex min-w-0 items-center gap-3 rounded-control border border-border-default bg-surface-canvas p-3 text-sm">
    <span aria-hidden="true" className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-control bg-surface-raised text-text-action">
      <Scan size={32} className="absolute inset-0 m-auto" strokeWidth={1.5} />
      <FileText size={15} className="text-text-secondary" strokeWidth={1.5} />
      {scanning && <span className="document-scan-line absolute inset-x-2 top-1/2 border-b-2 border-current" />}
    </span>
    <span className="min-w-0">
      <span className="block font-semibold text-text-strong">{scanning ? pairedId ? 'Processing ID…' : 'Scanning document…' : 'Waiting to scan…'}</span>
      {scanning && <span className="block text-text-secondary">{pairedId ? 'Reading details from the front. The back is included as supporting evidence.' : 'Checking legibility and reading details.'}</span>}
    </span>
  </div>
}
