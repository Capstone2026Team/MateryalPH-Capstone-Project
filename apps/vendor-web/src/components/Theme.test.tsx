import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeControl, ThemeProvider, useTheme } from '@materyalph/web-ui'

let dark = false
const listeners = new Set<() => void>()
function Account() {
  const theme = useTheme()
  return <><button onClick={() => theme?.bindAccount('account-a')}>Account A</button><button onClick={() => theme?.bindAccount('account-b')}>Account B</button><button onClick={() => theme?.bindAccount(null)}>Sign out</button><ThemeControl /><input aria-label="Draft" /></>
}
function system(value: boolean) { act(() => { dark = value; listeners.forEach(listener => listener()) }) }
beforeEach(() => {
  dark = false
  localStorage.clear()
  delete document.documentElement.dataset.theme
  vi.stubGlobal('matchMedia', () => ({ get matches() { return dark }, addEventListener: (_: string, listener: () => void) => listeners.add(listener), removeEventListener: (_: string, listener: () => void) => listeners.delete(listener) }))
})
afterEach(() => { vi.unstubAllGlobals(); listeners.clear() })

describe('shared portal appearance', () => {
  it('follows system changes until a theme is selected and can return to System', () => {
    render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(screen.getByRole('group', { name: 'Appearance' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
    system(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
    fireEvent.click(screen.getByRole('radio', { name: 'Light' }))
    system(false); system(true)
    expect(document.documentElement.dataset.theme).toBe('light')
    fireEvent.click(screen.getByRole('radio', { name: 'System' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
  it('restores a saved selection after remount without losing form state on switching', () => {
    const view = render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    fireEvent.change(screen.getByLabelText('Draft'), { target: { value: 'Unsaved order note' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    fireEvent.click(screen.getByText('Account A'))
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
    expect(screen.getByLabelText('Draft')).toHaveValue('Unsaved order note')
    view.unmount()
    render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
  it('isolates account and portal preferences and restores them after signing in again', () => {
    const view = render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    fireEvent.click(screen.getByText('Account A'))
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    fireEvent.click(screen.getByText('Sign out'))
    fireEvent.click(screen.getByText('Account B'))
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
    fireEvent.click(screen.getByText('Account A'))
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
    view.unmount()
    render(<ThemeProvider portal="admin"><Account /></ThemeProvider>)
    fireEvent.click(screen.getByText('Account A'))
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
  })
  it('synchronizes the current account with another tab', () => {
    render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    fireEvent.click(screen.getByText('Account A'))
    localStorage.setItem('materyalph:vendor:theme:account-a', 'dark')
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'materyalph:vendor:theme:account-a' })))
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked()
  })
  it('handles invalid saved data and unavailable storage', () => {
    localStorage.setItem('materyalph:vendor:theme:guest', 'invalid')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage disabled') })
    render(<ThemeProvider portal="vendor"><Account /></ThemeProvider>)
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    vi.restoreAllMocks()
  })
})
