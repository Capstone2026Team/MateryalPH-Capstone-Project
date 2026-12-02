import { useEffect, useRef, useState } from 'react'
import { Eye } from 'lucide-react'
import { Button, type ButtonVariant } from './button'
import { FormDialog } from './form-dialog'
import { readWebPrivateFile } from './web-api-session'

type EvidenceSource =
  | { file: File; loadUrl?: never; apiBasePath?: never }
  | { file?: never; loadUrl: () => Promise<{ url: string }>; apiBasePath: string }

export function PrivateEvidenceButton({ file, loadUrl, apiBasePath, fileName, children, disabled = false, variant = 'quiet' }: EvidenceSource & {
  children: React.ReactNode; disabled?: boolean; variant?: ButtonVariant; fileName?: string
}) {
  const mounted = useRef(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<{ url: string; type: string; imageFailed: boolean } | null>(null)
  const previewUrl = preview?.url
  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  async function open() {
    if (busy) return
    setBusy(true); setError('')
    try {
      const blob = file ?? await readWebPrivateFile(apiBasePath, (await loadUrl()).url)
      if (mounted.current) setPreview({ url: URL.createObjectURL(blob), type: blob.type, imageFailed: false })
    } catch {
      if (mounted.current) setError('Preview could not be opened. Try again.')
    } finally { if (mounted.current) setBusy(false) }
  }

  const name = file?.name || fileName || 'Verification document'
  return <div data-review-action className="min-w-0">
    <Button variant={variant} className="whitespace-normal text-left" disabled={disabled} aria-disabled={busy || undefined} aria-haspopup="dialog" onClick={() => void open()}>
      {variant !== 'quiet' && <Eye size={16} className="shrink-0" aria-hidden="true" />}
      {busy ? 'Loading document…' : children}
    </Button>
    {error && <p role="alert" className="mt-2 text-sm text-status-error">{error}</p>}
    {preview &&
      <FormDialog open title="Document preview" description={name} tutorialHelp={false} initialFocus="title" onClose={() => setPreview(null)}
        footer={<div className="flex flex-wrap items-center justify-end gap-3">
          <a href={preview.url} download={file?.name || fileName || 'verification-document'} className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-text-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">Download document</a>
          <Button variant="secondary" onClick={() => setPreview(null)}>Close preview</Button>
        </div>}>
        {preview.imageFailed ? <p role="alert" className="text-sm text-status-error">This image could not be displayed.</p>
          : preview.type.startsWith('image/') ? <img src={preview.url} alt={name} className="max-h-[65dvh] w-full rounded-control bg-surface-canvas object-contain" onError={() => setPreview({ ...preview, imageFailed: true })} />
          : <iframe src={preview.url} title={name} className="h-[65dvh] w-full rounded-control border border-border-default" />}
      </FormDialog>}
  </div>
}
