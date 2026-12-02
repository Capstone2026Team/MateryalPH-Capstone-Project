import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FileText, FileUp } from 'lucide-react'
import { Button } from './button'
import { UploadStateIcon } from './upload-state'
import { PrivateEvidenceButton } from './private-evidence-button'

export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 gap-5 md:grid-cols-2 [&>*:only-child]:col-span-full">{children}</div>
}

export function AuthorityScopePanel({ selected = [] }: { selected?: string[] }) {
  return <fieldset className="grid gap-2"><legend className="font-semibold">Requested authority scopes</legend>{['TAX_DECLARATIONS', 'COMMISSION_AGREEMENT', 'PAYMENT_CONFIGURATION'].map(scope => <label key={scope} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-action-primary" name="authority_scopes" value={scope} defaultChecked={selected.includes(scope)} />{scope.replaceAll('_', ' ')}</label>)}<p className="text-sm text-text-secondary">Requested scopes require an explicit Admin decision for the current representative. Account access alone does not establish authority.</p></fieldset>
}

type DocumentAttachment = { name: string; detail: string; size?: number; preview: ReactNode }

function AttachmentRow({ attachment, thumbnail }: { attachment: DocumentAttachment; thumbnail?: ReactNode }) {
  return <div className="grid min-w-0 gap-3 rounded-control border border-border-default bg-surface-canvas p-3">
    {thumbnail}
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 basis-36 items-start gap-3">
        <FileText size={20} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold" title={attachment.name}>{attachment.name}</p>
          <p className="mt-1 text-xs leading-5 text-text-secondary">{attachment.detail}{attachment.size ? ` · ${documentSize(attachment.size)}` : ''}</p>
        </div>
      </div>
      <div className="grid min-w-0 gap-2">{attachment.preview}</div>
    </div>
  </div>
}

function documentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function DocumentUploadField({ label, name, pdfOnly = false, busy = false, uploading = false, readOnly = false, replacementRequired = false, file, savedFile, submittedFile, error = '', onChange }: {
  label: string; name: string; pdfOnly?: boolean; busy?: boolean; uploading?: boolean; readOnly?: boolean; replacementRequired?: boolean
  file: File | null; savedFile?: DocumentAttachment | undefined; submittedFile?: DocumentAttachment | undefined; error?: string | undefined
  onChange: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [thumbnail, setThumbnail] = useState<{ file: File; url: string } | null>(null)
  const [localError, setLocalError] = useState('')
  const errorId = `${name}-error`
  const message = localError || error
  useEffect(() => {
    if (!file?.type.startsWith('image/')) {
      setThumbnail(null)
      return
    }
    const url = URL.createObjectURL(file)
    setThumbnail({ file, url })
    return () => URL.revokeObjectURL(url)
  }, [file])

  const selected: DocumentAttachment | undefined = savedFile ?? (file ? {
    name: file.name,
    detail: 'Pending Submission',
    size: file.size,
    preview: <PrivateEvidenceButton key="local-preview" file={file} variant="secondary">Preview document</PrivateEvidenceButton>,
  } : undefined)
  const hasAttachment = Boolean(selected || submittedFile)
  const chooseLabel = replacementRequired ? 'Upload another file' : hasAttachment ? 'Replace file' : 'Choose file'
  const uploaded = !replacementRequired && Boolean(savedFile || (!file && submittedFile))
  const choose = !readOnly && <Button id={`${name}-choose`} variant={hasAttachment ? 'secondary' : 'outline'} disabled={busy} aria-label={uploading ? `Uploading ${label}` : `${chooseLabel} for ${label}`} aria-describedby={message ? errorId : undefined} onClick={() => inputRef.current?.click()}>
    <UploadStateIcon state={uploading ? 'uploading' : uploaded ? 'uploaded' : 'idle'} />{uploading ? 'Uploading…' : chooseLabel}
  </Button>

  return <div className="grid min-w-0 content-start gap-3">
    {!readOnly && <input ref={inputRef} id={name} type="file" className="sr-only" tabIndex={-1} aria-label={`Select ${label}`} aria-invalid={replacementRequired || Boolean(message)} aria-describedby={message ? errorId : undefined} accept={pdfOnly ? '.pdf,application/pdf' : '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf'} disabled={busy} onChange={event => {
        const chosen = event.target.files?.[0]
        event.target.value = ''
        if (!chosen) return
        const extension = chosen.name.split('.').pop()?.toLowerCase() ?? ''
        const types: Record<string, string> = pdfOnly ? { pdf: 'application/pdf' } : { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf' }
        if (!chosen.size || chosen.size > 10 * 1024 * 1024 || !types[extension] || types[extension] !== chosen.type) {
          setLocalError(pdfOnly ? 'Select a non-empty PDF up to 10 MB.' : 'Select a non-empty JPG, JPEG, PNG or PDF up to 10 MB with a matching file type.'); return
        }
        setLocalError(''); onChange(chosen)
      }} />}
    {selected && <AttachmentRow attachment={selected} thumbnail={thumbnail && thumbnail.file === file ? <img src={thumbnail.url} alt={`${label} selected preview`} className="h-32 w-full rounded-control bg-surface-primary object-contain p-2" onError={() => setThumbnail(null)} /> : undefined} />}
    {submittedFile && !selected && <AttachmentRow attachment={submittedFile} />}
    {!hasAttachment && !replacementRequired && <div className="flex min-h-20 min-w-0 flex-wrap items-center justify-between gap-3 rounded-control border border-dashed border-border-default bg-surface-canvas p-3">
      <span className="flex items-center gap-2 text-sm text-text-secondary"><FileUp size={20} className="shrink-0" aria-hidden="true" />{readOnly ? 'No document on file' : 'No file selected'}</span>
      {choose}
    </div>}
    {(hasAttachment || replacementRequired) && !readOnly && <div className="flex flex-wrap gap-2">
      {choose}
      {selected && <Button variant="quiet" disabled={busy} onClick={() => { setLocalError(''); onChange(null) }}>Remove</Button>}
    </div>}
    {submittedFile && selected && <AttachmentRow attachment={submittedFile} />}
    {message && <p id={errorId} role="alert" className="text-sm text-status-error">{message}</p>}
  </div>
}

export function OnboardingFormSection({ title, description, children, panel = false, region = false }: { title: string; description?: string; children: ReactNode; panel?: boolean; region?: boolean }) {
  if (!panel) return <fieldset className="grid min-w-0 gap-5 border-t border-border-default pt-6"><legend className="text-lg font-semibold">{title}</legend>{description && <p className="-mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{description}</p>}{children}</fieldset>
  return <section role={region ? 'region' : 'group'} aria-label={title} className="min-w-0 overflow-hidden mp-card">
    <header className="mp-card-padded border-b border-border-default">
      <h3 className="mp-card-heading">{title}</h3>
      {description && <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">{description}</p>}
    </header>
    <div className="mp-card-padded grid min-w-0 gap-5">{children}</div>
  </section>
}
