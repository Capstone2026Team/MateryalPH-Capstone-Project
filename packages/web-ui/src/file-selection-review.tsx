import { useEffect, useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from './button'
import { UploadStateIcon } from './upload-state'

/** Previews stay local; optional status reflects uploads performed by the owning domain form. */
export function FileSelectionReview({ files, onRemove, disabled = false, compact = false, uploadState }: {
  files: File[]; onRemove: (index: number) => void; disabled?: boolean; compact?: boolean
  uploadState?: (file: File) => 'uploading' | 'uploaded' | undefined
}) {
  if (!files.length) return null
  const pending = files.some(file => uploadState?.(file) !== 'uploaded')
  return <div className="grid min-w-0 gap-3">
    <p className="text-sm font-semibold" role="status">{pending ? `Selected files (${files.length}) · review before submitting` : `Uploaded files (${files.length})`}</p>
    <ul aria-label="Selected evidence files" className={`grid min-w-0 gap-3 ${files.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {files.map((file, index) => <li key={`${file.name}-${file.size}-${file.lastModified}-${index}`} className="min-w-0 rounded-control border border-border-default bg-surface-primary p-3">
        <SelectedFile file={file} compact={compact} disabled={disabled} onRemove={() => onRemove(index)} uploadState={uploadState?.(file)} />
      </li>)}
    </ul>
    <p className="text-xs text-text-secondary">{pending ? 'Pending upload. Files are attached when you submit the form.' : 'Files uploaded successfully and attached to the record.'}</p>
  </div>
}

function SelectedFile({ file, onRemove, disabled, compact, uploadState }: { file: File; onRemove: () => void; disabled: boolean; compact: boolean; uploadState?: 'uploading' | 'uploaded' | undefined }) {
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const [failed, setFailed] = useState(false)
  const image = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
  const video = file.type.startsWith('video/')
  const supported = image || video || file.type === 'application/pdf'
  useEffect(() => {
    setFailed(false)
    if (!supported) { setPreview(null); return }
    const url = URL.createObjectURL(file)
    setPreview({ file, url })
    return () => URL.revokeObjectURL(url)
  }, [file, supported])
  const url = preview?.file === file ? preview.url : null
  return <div className="grid min-w-0 gap-3">
    {image && url && !failed
      ? <img src={url} alt={`Selected evidence preview: ${file.name}`} className={`${compact ? 'h-16' : 'h-32'} w-full rounded-control bg-surface-canvas object-contain`} onError={() => setFailed(true)} />
      : video && url && !failed ? <video src={url} controls preload="metadata" aria-label={`Selected evidence preview: ${file.name}`} className={`${compact ? 'h-24' : 'h-32'} w-full rounded-control bg-surface-canvas`} onError={() => setFailed(true)} />
      : <div className="grid h-32 place-content-center justify-items-center gap-2 rounded-control bg-surface-canvas text-text-secondary"><FileText size={28} aria-hidden="true" /><span className="text-xs">{failed ? 'Image preview unavailable' : file.type === 'application/pdf' ? 'PDF document' : 'Preview unavailable'}</span></div>}
    <div className="min-w-0"><p className="break-all text-sm font-semibold">{file.name}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">{uploadState && <UploadStateIcon state={uploadState} size={14} />}{(file.size / 1024 / 1024).toFixed(2)} MB · {uploadState === 'uploading' ? 'Uploading…' : uploadState === 'uploaded' ? 'Uploaded' : 'Selected'}</p></div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      {url && <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Preview ${file.name}`} className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-text-action underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">Preview file</a>}
      <Button variant="quiet" disabled={disabled} aria-label={`Remove ${file.name}`} onClick={onRemove}>Remove</Button>
    </div>
  </div>
}
