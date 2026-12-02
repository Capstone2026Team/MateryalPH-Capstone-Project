import { AsyncLoading } from './async-state'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Button } from './button'

export type ComboboxOption = { code: string; name: string; level?: string; description?: string | null }
export function SearchableCombobox({ label, value, disabled = false, load, onChange, search, children }: {
  label: string; value: ComboboxOption | null; disabled?: boolean;
  load: (query: string, page: number) => Promise<{ items: ComboboxOption[]; hasMore: boolean }>;
  onChange: (value: ComboboxOption | null) => void;
  search?: { placeholder: string; hint: string; emptyMessage: string; attribution: ReactNode };
  children?: ReactNode;
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(value?.name ?? '')
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<ComboboxOption[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [active, setActive] = useState(-1)
  const [retry, setRetry] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load
  const suggestionsOpen = open && !disabled && (!search || query.trim().length >= 2)
  useEffect(() => { if (value) setQuery(value.name) }, [value])
  useEffect(() => {
    if (suggestionsOpen && active >= 0) document.getElementById(`${id}-${active}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [active, id, suggestionsOpen])
  useEffect(() => {
    if (!suggestionsOpen) return
    let current = true
    setBusy(true); setError(''); setActive(-1)
    const timer = window.setTimeout(() => {
      void loadRef.current(value ? '' : query, page).then(result => {
        if (current) { setOptions(previous => page === 1 ? result.items : [...previous, ...result.items]); setMore(result.hasMore); setBusy(false) }
      }).catch(() => { if (current) { setError('Location suggestions could not be loaded.'); setOptions([]); setMore(false); setBusy(false) } })
    }, 200)
    return () => { current = false; window.clearTimeout(timer) }
  }, [suggestionsOpen, query, value, page, retry])
  function select(option: ComboboxOption) { onChange(option); setQuery(option.name); setOpen(false); setActive(-1) }
  return <div className="relative grid min-w-0 content-start gap-2" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <label htmlFor={id} className="text-sm font-semibold">{label} {!search && <span aria-hidden="true">*</span>}</label>
    <div className="flex gap-2">
      <input ref={input} id={id} role="combobox" aria-autocomplete="list" aria-expanded={suggestionsOpen} aria-controls={suggestionsOpen ? `${id}-options` : undefined} aria-activedescendant={suggestionsOpen && options[active] ? `${id}-${active}` : undefined} aria-required={!search} aria-invalid={!search && !value && Boolean(query)} aria-describedby={`${id}-help`} autoComplete="off" disabled={disabled} value={query} maxLength={search ? 200 : undefined} placeholder={search?.placeholder ?? `Search or select ${label.toLowerCase()}…`} className="min-h-12 w-full min-w-0 rounded-control border border-border-default bg-surface-primary px-3 focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20" onFocus={() => { if (!value) { setOpen(true); setPage(1) } }} onChange={event => { onChange(null); setQuery(event.target.value); setPage(1); setOpen(true); setOptions([]); setMore(false); setActive(-1) }} onKeyDown={event => {
        if (event.key === 'Escape') { setOpen(false); setActive(-1) }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault(); setOpen(true)
          if (options.length) setActive(index => index < 0 && event.key === 'ArrowUp' ? options.length - 1 : Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))))
        }
        if (event.key === 'Enter' && (search || suggestionsOpen)) { event.preventDefault(); if (suggestionsOpen && options[active]) select(options[active]) }
      }} />
      {(value || query) && <Button variant="quiet" aria-label={`Clear ${label}`} onClick={() => { onChange(null); setQuery(''); setPage(1); setOptions([]); setMore(false); setActive(-1); input.current?.focus(); setOpen(true) }}>Clear</Button>}
    </div>
    <p id={`${id}-help`} className="text-sm text-text-secondary">{search?.hint ?? (disabled ? 'Select the preceding address field first.' : !value && query ? 'Select a matching official location from the suggestions.' : value?.level === 'REGION' ? 'Region grouping for locations without a province parent.' : 'Select an official PSGC location.')}</p>
    {suggestionsOpen && <div className={`rounded-control border border-border-default bg-surface-primary p-2 shadow-sm ${search ? '' : 'absolute inset-x-0 top-full z-50 mt-1'}`}>
      <ul id={`${id}-options`} role="listbox" aria-label={`${label} suggestions`} className="max-h-64 overflow-y-auto">
        {options.map((option, index) => <li id={`${id}-${index}`} key={option.code} role="option" aria-selected={value?.code === option.code} className={`min-h-11 cursor-pointer break-words rounded-control px-3 py-3 hover:bg-surface-canvas ${index === active ? 'bg-surface-canvas' : ''}`} onMouseDown={event => event.preventDefault()} onClick={() => select(option)}><span className="block text-sm font-semibold">{option.name}{option.level === 'REGION' ? ' (no province)' : ''}</span>{option.description && <span className="block text-sm text-text-secondary">{option.description}</span>}</li>)}
      </ul>
      {busy && <AsyncLoading compact label="Loading locations…" />}
      {error && <div className="grid justify-items-start gap-2 p-2"><p role="alert" className="text-sm">{error}</p><Button variant="secondary" onClick={() => setRetry(value => value + 1)}>Retry locations</Button></div>}
      {!busy && !error && options.length === 0 && <p role="status" className="p-2 text-sm text-text-secondary">{search?.emptyMessage ?? 'No matching official locations.'}</p>}
      {more && !busy && <Button variant="quiet" onClick={() => setPage(value => value + 1)}>Load more locations</Button>}
      {search && options.length > 0 && <div className="border-t border-border-default px-3 pb-1 pt-2 text-right">{search.attribution}</div>}
    </div>}
    {children}
  </div>
}
