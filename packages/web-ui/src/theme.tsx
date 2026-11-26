import { createContext, useCallback, useContext, useId, useLayoutEffect, useState, type ReactNode } from 'react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import './theme.css'

export type ThemePreference = 'system' | 'light' | 'dark'
type ThemeState = { account: string | null; preference: ThemePreference }
type ThemeContextValue = ThemeState & { setPreference: (value: ThemePreference) => void; bindAccount: (id: string | null) => void }
const ThemeContext = createContext<ThemeContextValue | null>(null)
const valid = (value: string | null): ThemePreference => value === 'light' || value === 'dark' ? value : 'system'
const key = (portal: string, account: string | null) => `materyalph:${portal}:theme:${account ?? 'guest'}`
function read(portal: string, account: string | null): ThemePreference {
  try { return valid(localStorage.getItem(key(portal, account))) } catch { return 'system' }
}
function initial(portal: string): ThemeState {
  let account: string | null = null
  try { account = localStorage.getItem(`materyalph:${portal}:theme-account`) } catch { /* Storage is optional. */ }
  return { account, preference: read(portal, account) }
}
function apply(preference: ThemePreference) {
  document.documentElement.dataset.theme = preference === 'system'
    ? window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    : preference
}

/** Only non-sensitive display preferences and opaque account IDs are stored here. */
export function ThemeProvider({ portal, children }: { portal: 'admin' | 'vendor'; children: ReactNode }) {
  const [state, setState] = useState(() => initial(portal))
  const bindAccount = useCallback((account: string | null) => {
    setState(current => {
      if (current.account === account) return current
      let preference = read(portal, account)
      // A choice made on sign-in carries into an account without a saved choice.
      if (account) {
        try {
          if (localStorage.getItem(key(portal, account)) === null) {
            const guest = localStorage.getItem(key(portal, null))
            if (guest !== null) {
              preference = valid(guest)
              localStorage.setItem(key(portal, account), preference)
            }
          }
        } catch { if (current.account === null) preference = current.preference }
      }
      return { account, preference }
    })
  }, [portal])
  const setPreference = useCallback((preference: ThemePreference) => {
    setState(current => {
      try { localStorage.setItem(key(portal, current.account), preference) } catch { /* Switching still works in memory. */ }
      return { ...current, preference }
    })
  }, [portal])
  useLayoutEffect(() => {
    apply(state.preference)
    try {
      if (state.account) localStorage.setItem(`materyalph:${portal}:theme-account`, state.account)
      else localStorage.removeItem(`materyalph:${portal}:theme-account`)
    } catch { /* Storage is optional. */ }
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const change = () => { if (state.preference === 'system') apply('system') }
    const storage = (event: StorageEvent) => {
      if (event.key === null || event.key === key(portal, state.account)) {
        setState(current => ({ ...current, preference: read(portal, current.account) }))
      }
    }
    media?.addEventListener('change', change)
    window.addEventListener('storage', storage)
    return () => { media?.removeEventListener('change', change); window.removeEventListener('storage', storage) }
  }, [portal, state.account, state.preference])
  return <ThemeContext.Provider value={{ ...state, setPreference, bindAccount }}>{children}</ThemeContext.Provider>
}

export function useTheme() { return useContext(ThemeContext) }

const themeOptions = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const

export function ThemeControl() {
  const theme = useTheme()
  const name = useId()
  if (!theme) return null
  return <fieldset className="mp-theme-control">
    <legend>Appearance</legend>
    <div className="mp-theme-control__options">
      {themeOptions.map(({ value, label, Icon }) => <label key={value} className="mp-theme-control__option">
        <input className="sr-only" type="radio" name={name} value={value} checked={theme.preference === value} onChange={() => theme.setPreference(value)} />
        <span className="mp-theme-control__choice">
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{label}</span>
          {theme.preference === value && <Check className="mp-theme-control__check" size={12} strokeWidth={2.5} aria-hidden="true" />}
        </span>
      </label>)}
    </div>
  </fieldset>
}
