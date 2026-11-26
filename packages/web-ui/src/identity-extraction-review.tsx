import { useEffect, useId, useRef, useState } from 'react'
import { Button } from './button'
import { Field } from './field'
import { AsyncLoading } from './async-state'

export type IdentitySuggestions = Partial<Record<'surname' | 'firstName' | 'middleName' | 'suffix' | 'fullName' | 'idNumber', string>>
export type IdentityExtraction = { status: string; confidence: number | null; suggestions: IdentitySuggestions }

/** Suggestions are unnamed inputs: only an explicit review action copies them into the saved form. */
export function IdentityExtractionReview({ fileId, idType, representative = false, disabled = false, load, onApply }: {
  fileId: string; idType: string; representative?: boolean; disabled?: boolean;
  load: () => Promise<IdentityExtraction>; onApply: (suggestions: IdentitySuggestions) => void;
}) {
  const prefix = useId()
  const loader = useRef(load)
  loader.current = load
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'applied'>('loading')
  const [message, setMessage] = useState('')
  const [values, setValues] = useState<IdentitySuggestions>({})
  useEffect(() => {
    let current = true
    setState('loading'); setValues({}); setMessage('')
    void loader.current().then(result => {
      if (!current) return
      if (result.status === 'EXTRACTED' && Object.values(result.suggestions).some(Boolean)) {
        setValues(result.suggestions); setState('ready')
        setMessage(result.confidence !== null && result.confidence < 0.75 ? 'Some text may be unclear. Check every value against your ID.' : 'Check these details against your ID and correct any mistakes.')
      } else {
        setState('failed')
        setMessage(result.status === 'UNSUPPORTED' ? 'Automatic reading supports JPG and PNG images. Keep this PDF and enter the details manually, or choose a clear photo.' : result.status === 'UNAVAILABLE' ? 'Automatic reading is temporarily unavailable. Retry or enter the details manually.' : 'We could not read the ID clearly. Choose a sharper photo, retry, or enter the details manually.')
      }
    }).catch((cause: unknown) => { if (current) { setState('failed'); setMessage(cause instanceof Error ? cause.message : 'The ID could not be read. Retry or enter the details manually.') } })
    return () => { current = false }
  }, [fileId, idType, attempt])
  if (state === 'loading') return <div role="status" aria-live="polite"><AsyncLoading label="Reading ID details…" /></div>
  if (state === 'applied') return <p role="status" className="text-sm text-text-secondary">Reviewed details applied. Check the form before submitting for Admin review.</p>
  const fields = representative ? [['fullName', 'Full name'], ['idNumber', 'ID number']] as const : [['surname', 'Surname'], ['firstName', 'First name'], ['middleName', 'Middle name'], ['suffix', 'Suffix'], ['idNumber', 'ID number']] as const
  return <section aria-label="Read ID details" className="grid min-w-0 gap-3 border-t border-border-default pt-4">
    <div><h4 className="text-sm font-semibold">{state === 'ready' ? 'Review extracted details' : 'ID reading'}</h4><p role={state === 'failed' ? 'alert' : 'status'} className="mt-1 text-sm text-text-secondary">{message}</p></div>
    {state === 'ready' && <>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">{fields.filter(([key]) => values[key] !== undefined).map(([key, label]) => <Field key={key} label={label} id={`${prefix}-${key}`} autoComplete="off" type={key === 'idNumber' ? 'password' : 'text'} maxLength={key === 'suffix' ? 10 : key === 'idNumber' ? 64 : key === 'fullName' ? 180 : 100} value={values[key] ?? ''} disabled={disabled} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} />)}</div>
      {!representative && values.fullName && !values.surname && !values.firstName && <p className="text-sm text-text-secondary">Name read: {values.fullName}. Enter its separate parts in the legal-name fields above.</p>}
      <div><Button type="button" variant="secondary" disabled={disabled || !fields.some(([key]) => values[key]?.trim())} onClick={() => { onApply(values); setValues({}); setState('applied') }}>Use reviewed details</Button></div>
      <p className="text-xs text-text-secondary">OCR is a suggestion. Admin verifies the submitted document.</p>
    </>}
    {state === 'failed' && <div><Button type="button" variant="quiet" disabled={disabled} onClick={() => setAttempt(value => value + 1)}>Retry ID reading</Button></div>}
  </section>
}
