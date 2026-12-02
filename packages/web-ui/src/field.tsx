import { createContext, useContext, forwardRef, useEffect, useId, useState, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react'
import { Check, CircleAlert } from 'lucide-react'

export const FormErrors = createContext<Record<string, string>>({})
export const FormEvidenceMatches = createContext<Record<string, 'match' | 'different'>>({})

export function FieldEvidenceMatch({ name }: { name: string }) {
  const match = useContext(FormEvidenceMatches)[name]
  if (!match) return null
  const Icon = match === 'match' ? Check : CircleAlert
  return <span role="status" className={`inline-flex items-center gap-1 text-xs font-medium ${match === 'match' ? 'text-success-strong' : 'text-status-error'}`}>
    <Icon size={14} aria-hidden="true" />{match === 'match' ? 'Matches scan' : 'Differs from scan'}
  </span>
}
const ControlScope = createContext('')
export function FormControlScope({ prefix, children }: { prefix: string; children: ReactNode }) {
  return <ControlScope.Provider value={prefix}>{children}</ControlScope.Provider>
}
export function useFormControlScope() { return useContext(ControlScope) }

export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string | undefined
  hint?: ReactNode
  startAdornment?: ReactNode
  readOnlyWhenMatched?: boolean
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ className = '', error, hint, startAdornment, id, label, required, type, readOnly, readOnlyWhenMatched = false, ...props }, ref) => {
    const errors = useContext(FormErrors)
    error = error || errors[props.name ?? '']
    const generatedId = useId()
    const scope = useFormControlScope()
    const match = useContext(FormEvidenceMatches)[props.name ?? '']
    const [visible, setVisible] = useState(false)
    const fieldId = scope + (id ?? props.name ?? generatedId)
    const fieldReadOnly = readOnly || (readOnlyWhenMatched && match === 'match')
    const nonInteractive = readOnlyWhenMatched && fieldReadOnly
    useEffect(() => {
      if (nonInteractive && document.activeElement instanceof HTMLInputElement && document.activeElement.id === fieldId) {
        document.activeElement.blur()
      }
    }, [fieldId, nonInteractive])
    const descriptionId = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined
    const fieldLabel = <label htmlFor={fieldId} onClick={event => { if (nonInteractive) event.preventDefault() }}>{label} {required && <span className="text-status-error" aria-hidden="true">*</span>}</label>

    return (
      <div className="grid min-w-0 gap-2 text-sm font-semibold text-text-strong">
        {match && props.name ? <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {fieldLabel}<FieldEvidenceMatch name={props.name} />
        </div> : fieldLabel}
        <div className="relative">
        {startAdornment && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-normal text-text-secondary">{startAdornment}</span>}
        <input
          aria-describedby={descriptionId}
          aria-invalid={Boolean(error)}
          className={`min-h-12 w-full min-w-0 rounded-control border bg-surface-primary px-3 py-2 text-base font-normal text-text-strong transition-[border-color,box-shadow] motion-reduce:transition-none sm:min-h-11 placeholder:text-text-secondary focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20 disabled:cursor-not-allowed disabled:bg-surface-canvas disabled:opacity-60 ${nonInteractive ? 'pointer-events-none select-none' : ''} ${startAdornment ? 'pl-8' : ''} ${type === 'password' ? 'pr-20' : ''} ${error ? 'border-status-error' : 'border-border-default'} ${className}`}
          id={fieldId}
          ref={ref}
          required={required}
          readOnly={fieldReadOnly}
          type={type === 'password' && visible ? 'text' : type}
          {...props}
          aria-disabled={nonInteractive || props['aria-disabled']}
          tabIndex={nonInteractive ? -1 : props.tabIndex}
          onFocus={event => {
            if (nonInteractive) event.currentTarget.blur()
            else props.onFocus?.(event)
          }}
        />
        {type === 'password' && <button type="button" className="absolute inset-y-0 right-0 min-h-12 min-w-16 rounded-control px-3 text-sm font-semibold text-text-action disabled:opacity-50" disabled={props.disabled} aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-controls={fieldId} aria-pressed={visible} onClick={() => setVisible((value) => !value)}>{visible ? 'Hide' : 'Show'}</button>}
        </div>
        {error ? <span className="text-sm font-normal text-status-error" id={descriptionId} role="alert">{error}</span> : hint ? <span className="text-sm font-normal text-text-secondary" id={descriptionId}>{hint}</span> : null}
      </div>
    )
  },
)

Field.displayName = 'Field'

export function TextArea({ label, error, hint, id, className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; hint?: ReactNode }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const descriptionId = error || hint ? `${fieldId}-description` : undefined
  return <div className="grid min-w-0 gap-2 text-sm font-semibold text-text-strong">
    <label htmlFor={fieldId}>{label}</label>
    <textarea {...props} id={fieldId} aria-invalid={Boolean(error)} aria-describedby={descriptionId} className={`min-h-24 w-full min-w-0 rounded-control border border-border-default bg-surface-primary px-3 py-2 text-base font-normal text-text-strong focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20 disabled:opacity-60 ${className}`} />
    {(error || hint) && <span id={descriptionId} role={error ? 'alert' : undefined} className={`text-sm font-normal ${error ? 'text-status-error' : 'text-text-secondary'}`}>{error || hint}</span>}
  </div>
}
