import { PublicFinanceApi, ResponseError } from '@materyalph/api-client-ts'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import App from './App'
import * as authApi from './lib/auth-api'
import { resetEnterpriseLoaderForTests } from './lib/recaptcha-enterprise'

const routers: ReturnType<typeof createBrowserRouter>[] = []
function renderApp() {
  const router = createBrowserRouter([{ path: '*', element: <App /> }])
  routers.push(router)
  return render(<RouterProvider router={router} />)
}

vi.mock('./lib/auth-api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/auth-api')>()
  return { ...actual, registerVendor: vi.fn(), signIn: vi.fn() }
})

describe('Vendor public portal', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    vi.mocked(authApi.registerVendor).mockReset()
    vi.mocked(authApi.signIn).mockReset()
  })

  afterEach(() => {
    for (const router of routers.splice(0)) router.dispose()
    delete window.grecaptcha
    resetEnterpriseLoaderForTests()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  test('carries the Vendor sign-in email into the shared recovery choices', () => {
    window.history.replaceState({}, '', '/login')
    renderApp()
    fireEvent.change(screen.getByRole('textbox', { name: /Email address/ }), { target: { value: 'owner@example.test' } })
    fireEvent.click(screen.getByRole('link', { name: 'Forgot password?' }))
    expect(screen.getByRole('heading', { name: 'Recover your account' })).toBeVisible()
    expect(screen.getByText('o••••@example.test')).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Use recovery codes' })).toBeVisible()
  })

  test('shows invitation acceptance validation beside the affected field', async () => {
    const renderWidget = installRecaptcha()
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { csrf_token: 'test-csrf-token' }, meta: {}, errors: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(validationError({ password: ['The password must contain at least one uppercase and one lowercase letter.'] }).response)
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState({}, '', '/accept-invite?token=test-token')
    renderApp()

    await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce())
    const parameters = renderWidget.mock.calls[0]?.[1] as Record<string, unknown>
    expect(parameters.action).toBe('vendor_invitation_accept')
    act(() => (parameters.callback as (token: string) => void)('invitation-checkbox-token'))

    fireEvent.change(screen.getByLabelText(/Invited email/i), { target: { value: 'employee@example.test' } })
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Test Employee' } })
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'ValidPassword123' } })
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'ValidPassword123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }))

    expect(await screen.findByText('The password must contain at least one uppercase and one lowercase letter.')).toBeVisible()
    expect(screen.getByLabelText(/^Password/i, { selector: 'input' })).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  test('invitation success carries the email into verification and separates the actions', async () => {
    const accept = vi.spyOn(authApi, 'acceptVendorStaffInvitation').mockResolvedValue({} as never)
    const renderWidget = installRecaptcha()
    window.history.replaceState({}, '', '/accept-invite?token=test-token')
    renderApp()
    await completeInvitationForm(renderWidget)
    fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }))

    expect(await screen.findByRole('heading', { name: 'Your invitation is accepted' })).toBeVisible()
    expect(accept).toHaveBeenCalledWith(expect.objectContaining({ email: 'employee@example.test' }), { recaptchaToken: 'invitation-checkbox-token' })
    expect(screen.getByRole('link', { name: /Already verified/ })).toHaveAttribute('href', '/login')
    fireEvent.click(screen.getByRole('link', { name: 'Verify email' }))
    expect(await screen.findByRole('textbox', { name: 'Email address' })).toHaveValue('employee@example.test')
    expect(window.location.search).toBe('')
    expect(screen.getByRole('textbox', { name: 'Verification code' })).toHaveAttribute('autocomplete', 'one-time-code')
  })

  test('invitation email fallback resumes acceptance using the HttpOnly proof', async () => {
    const stepUp = new ResponseError(new Response(JSON.stringify({ data: null, meta: {}, errors: [{ code: 'BOT_STEP_UP_REQUIRED', message: 'Confirm this request.', details: { challenge_id: 'test-challenge', expires_at: '2026-10-13T10:00:00Z', resend_after_seconds: 60 } }] }), { status: 403, headers: { 'Content-Type': 'application/json' } }))
    const accept = vi.spyOn(authApi, 'acceptVendorStaffInvitation').mockRejectedValueOnce(stepUp).mockResolvedValueOnce({} as never)
    const verifyRisk = vi.spyOn(authApi, 'verifyRiskChallenge').mockResolvedValue({} as never)
    const renderWidget = installRecaptcha()
    window.history.replaceState({}, '', '/accept-invite?token=test-token')
    renderApp()
    await completeInvitationForm(renderWidget)
    fireEvent.click(screen.getByRole('button', { name: 'Use an email security check instead' }))
    fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }))
    const riskCode = await screen.findByRole('textbox', { name: 'Risk-verification code' })
    fireEvent.paste(riskCode, { clipboardData: { getData: () => '123 456' } })
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }))

    expect(await screen.findByRole('heading', { name: 'Your invitation is accepted' })).toBeVisible()
    expect(verifyRisk).toHaveBeenCalledWith('test-challenge', 'employee@example.test', '123456')
    expect(accept.mock.calls[0]?.[1]).toEqual({ requestEmailStepUp: true })
    expect(accept.mock.calls[1]?.[1]).toEqual({})
  })

  test('invitation submission without a security checkbox does not call the API', async () => {
    const accept = vi.spyOn(authApi, 'acceptVendorStaffInvitation')
    const renderWidget = installRecaptcha()
    window.history.replaceState({}, '', '/accept-invite?token=test-token')
    renderApp()
    await completeInvitationForm(renderWidget)
    const parameters = renderWidget.mock.calls[0]?.[1] as Record<string, unknown>
    act(() => (parameters['expired-callback'] as () => void)())
    fireEvent.click(screen.getByRole('button', { name: 'Accept invitation' }))
    expect(await screen.findByText('Complete the security checkbox before continuing.')).toBeVisible()
    expect(accept).not.toHaveBeenCalled()
  })

  test('renders the approved opportunity, verification, and current fee disclosures', async () => {
    vi.spyOn(PublicFinanceApi.prototype, 'getPublicCommissionPolicy').mockResolvedValue({ data: { current: { id: 'policy-public', version: 2, commissionBasisPoints: 325, rateLabel: '3.25%', effectiveFrom: new Date(), status: 'CURRENT' } }, meta: {}, errors: [] })
    renderApp()

    expect(screen.getByRole('heading', { name: 'Build your store’s next chapter.' })).toBeVisible()
    fireEvent.click(screen.getByRole('tab', { name: 'Your store and Buyers' }))
    fireEvent.click(screen.getByText('What does Vendor verification provide?'))
    expect(screen.getByText(/Tier 1 supplier is a directory presence only/i)).toBeVisible()
    expect(await screen.findByText('3.25% monthly example')).toBeVisible()
    expect(screen.getByText('₱4,550.00')).toBeVisible()
    expect(screen.queryByText(/TEST\/DEMO only/i)).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /register your store/i }).at(0)).toHaveAttribute('href', '/register')
    expect(screen.getAllByRole('link', { name: 'Sign in' })[0]).toHaveAttribute('href', '/login')
  })

  test('exposes operable navigation and FAQ controls', () => {
    renderApp()

    const menu = screen.getByRole('button', { name: 'Open navigation' })
    fireEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Vendor portal' })).toHaveClass('site-nav--open')

    const firstTopic = screen.getByRole('tab', { name: 'Getting started' })
    expect(firstTopic).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Getting started' })).toBeVisible()
    fireEvent.keyDown(firstTopic, { key: 'End' })
    const paymentTopic = screen.getByRole('tab', { name: 'Payments and account security' })
    expect(paymentTopic).toHaveFocus()
    expect(paymentTopic).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('tabpanel', { name: 'Getting started' })).not.toBeInTheDocument()
    const faqSummary = screen.getByText('When is commission charged?')
    const details = faqSummary.closest('details')
    expect(details).not.toBeNull()
    fireEvent.click(faqSummary)
    expect(details).toHaveAttribute('open')
    fireEvent.keyDown(paymentTopic, { key: 'Home' })
    expect(firstTopic).toHaveFocus()
    expect(screen.getByRole('tabpanel', { name: 'Getting started' })).toBeVisible()
  })

  test('serves a real registration route from the primary CTA', () => {
    renderApp()
    const registrationLink = screen.getAllByRole('link', { name: /register your store/i }).at(0)
    expect(registrationLink).toBeDefined()
    fireEvent.click(registrationLink!)

    expect(screen.getByRole('heading', { name: 'Register your store' })).toBeVisible()
    expect(screen.getByRole('button', { name: /create owner account/i })).toBeEnabled()
    expect(screen.getByRole('link', { name: 'Register with Google' })).toHaveAttribute('href', '/register/google')
  })

  test.each(['/register', '/register/google'])('opens sign-up documents in a separate tab on %s', (path) => {
    window.history.replaceState({}, '', path)
    renderApp()
    for (const [name, href] of [
      ['Terms of Service', '/legal/terms-of-service'],
      ['Privacy Notice', '/legal/privacy-notice'],
    ]) {
      const link = screen.getByRole('link', { name: `${name} (opens in a new tab)` })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  test('shows a friendly portal-isolation error after a denied Google callback', () => {
    window.history.replaceState({}, '', '/auth/callback?status=error&code=PORTAL_ACCESS_DENIED')
    renderApp()

    expect(screen.getByRole('heading', { name: 'Google sign-in could not continue' })).toBeVisible()
    expect(screen.getByText(/This Vendor account cannot sign in right now/i)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Back to Vendor sign in' })).toHaveAttribute('href', '/login')
    expect(screen.queryByText('PORTAL_ACCESS_DENIED')).not.toBeInTheDocument()
  })

  test('password visibility does not clear the entered password', () => {
    window.history.replaceState({}, '', '/login')
    renderApp()
    const password = screen.getByLabelText(/^Password/i, { selector: 'input' })
    fireEvent.change(password, { target: { value: 'ExamplePassword123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    expect(password).toHaveValue('ExamplePassword123')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  test('registration shows password requirements only while the password control has focus and updates them as the Owner types', () => {
    window.history.replaceState({}, '', '/register')
    renderApp()
    const password = screen.getByLabelText(/^Password/i, { selector: 'input' })
    expect(screen.queryByRole('list', { name: 'Requirements for this password' })).not.toBeInTheDocument()
    expect(password).not.toHaveAttribute('aria-describedby')
    act(() => password.focus())
    const requirements = screen.getByRole('list', { name: 'Requirements for this password' })
    const status = () => Array.from(requirements.querySelectorAll('li')).map(item => item.textContent)
    expect(status()).toEqual([
      'Must be a minimum of 12 characters in length (not met)',
      'Must contain at least 1 uppercase letter (not met)',
      'Must contain at least 1 lowercase letter (not met)',
      'Must contain at least 1 number (not met)',
    ])
    expect(password).toHaveAccessibleDescription(/minimum of 12 characters/)
    fireEvent.change(password, { target: { value: 'abcdefghijkl' } })
    expect(status()).toEqual([
      'Must be a minimum of 12 characters in length (met)',
      'Must contain at least 1 uppercase letter (not met)',
      'Must contain at least 1 lowercase letter (met)',
      'Must contain at least 1 number (not met)',
    ])
    fireEvent.change(password, { target: { value: 'Abcdefghijk1' } })
    expect(status().every(item => item?.endsWith('(met)'))).toBe(true)
    const showPassword = screen.getByRole('button', { name: 'Show password' })
    act(() => showPassword.focus())
    fireEvent.click(showPassword)
    expect(requirements).toBeVisible()
    expect(password).toHaveValue('Abcdefghijk1')
    act(() => screen.getByLabelText(/^Confirm Password/i, { selector: 'input' }).focus())
    expect(screen.queryByRole('list', { name: 'Requirements for this password' })).not.toBeInTheDocument()
    expect(password).not.toHaveAttribute('aria-describedby')
    act(() => password.focus())
    expect(screen.getByRole('list', { name: 'Requirements for this password' })).toBeVisible()
    expect(screen.getAllByRole('listitem').filter(item => item.textContent?.endsWith('(met)'))).toHaveLength(4)
  })

  test.each(['ACCOUNT_NOT_FOUND', 'OIDC_STATE_INVALID', 'OIDC_KEYS_UNAVAILABLE', 'access_denied', 'unknown-internal-detail'])('Google callback %s offers safe recovery actions', (code) => {
    window.history.replaceState({}, '', `/auth/callback?status=error&code=${code}`)
    renderApp()
    expect(screen.getByRole('link', { name: 'Back to Vendor sign in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Register a Vendor account' })).toHaveAttribute('href', '/register')
    expect(screen.getByRole('button', { name: 'Use a different Google account' })).toBeEnabled()
    expect(screen.queryByText(code, { exact: true })).not.toBeInTheDocument()
  })

  test.each([
    [true, 'Secure your account'],
    [false, 'Verify it is you'],
  ])('routes the backend MFA enrollment flag %s to the correct state', async (mfaEnrollmentRequired, expectedHeading) => {
    vi.mocked(authApi.signIn).mockResolvedValue({
      data: { mfaRequired: true, mfaEnrollmentRequired },
    } as never)
    const renderWidget = installRecaptcha()

    window.history.replaceState({}, '', '/login')
    renderApp()
    await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce())
    const widgetParameters = renderWidget.mock.calls[0]?.[1] as Record<string, unknown>
    act(() => (widgetParameters.callback as (token: string) => void)('checkbox-token'))
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'vendor@example.test' } })
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'SecurePassword1' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('heading', { name: expectedHeading })).toBeVisible()
    expect(authApi.signIn).toHaveBeenCalledWith(
      'vendor@example.test',
      'SecurePassword1',
      { recaptchaToken: 'checkbox-token' },
    )
  })

  test('maps registration validation details to every visible control and retains unknown errors', async () => {
    vi.mocked(authApi.registerVendor).mockRejectedValue(validationError({
      full_name: ['Enter the Vendor Owner name.'],
      email: ['Enter a valid email address.'],
      mobile_e164: ['Enter a mobile number in international format.'],
      password: ['Use uppercase, lowercase, and a number.'],
      password_confirmation: ['The password confirmation does not match.'],
      terms_accepted: ['Accept the Terms of Service.'],
      privacy_accepted: ['Acknowledge the Privacy Notice.'],
      bot_protection: ['Complete Vendor verification.'],
      'bot_protection.recaptcha_token': ['The security checkbox expired.'],
      future_registration_field: ['Review the additional registration requirement.'],
    }))
    const renderWidget = installRecaptcha()

    window.history.replaceState({}, '', '/register')
    renderApp()
    await completeRegistrationForm(renderWidget)
    fireEvent.click(screen.getByRole('button', { name: /create owner account/i }))

    await waitFor(() => expect(authApi.registerVendor).toHaveBeenCalledOnce())
    const fullName = screen.getByLabelText(/Account Owner Name/i)
    expect(fullName).toHaveAttribute('aria-invalid', 'true')
    expect(fullName).toHaveAttribute('aria-describedby', 'full_name-error')
    expect(screen.getByText('Enter the Vendor Owner name.')).toHaveAttribute('role', 'alert')

    for (const [label, message] of [
      [/Email address/i, 'Enter a valid email address.'],
      [/Mobile number/i, 'Enter a mobile number in international format.'],
      [/^Password/i, 'Use uppercase, lowercase, and a number.'],
      [/Confirm password/i, 'The password confirmation does not match.'],
    ] as const) {
      expect(screen.getByLabelText(label, { selector: 'input' })).toHaveAttribute('aria-invalid', 'true')
      expect(screen.getByText(message)).toHaveAttribute('role', 'alert')
    }

    const terms = screen.getByLabelText(/I accept the versioned/i)
    const privacy = screen.getByLabelText(/I acknowledge the separate/i)
    expect(terms).toHaveAttribute('aria-invalid', 'true')
    expect(terms).toHaveAttribute('aria-describedby', 'terms_accepted-error')
    expect(privacy).toHaveAttribute('aria-invalid', 'true')
    expect(privacy).toHaveAttribute('aria-describedby', 'privacy_accepted-error')
    expect(screen.getByText('Accept the Terms of Service.')).toHaveAttribute('role', 'alert')
    expect(screen.getByText('Acknowledge the Privacy Notice.')).toHaveAttribute('role', 'alert')

    const captcha = document.getElementById('vendor-registration-captcha')
    expect(captcha).toHaveAttribute('aria-invalid', 'true')
    expect(captcha).toHaveTextContent('Complete Vendor verification.')
    expect(captcha).toHaveTextContent('The security checkbox expired.')
    expect(screen.getByText('Review the additional registration requirement.')).toBeVisible()
    await waitFor(() => expect(document.activeElement).toBe(fullName))

    fireEvent.change(fullName, { target: { value: 'Updated Vendor Owner' } })
    expect(screen.queryByText('Enter the Vendor Owner name.')).not.toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address.')).toBeVisible()
  })

  test('submits the completed reCAPTCHA token and leaves no stale errors after registration', async () => {
    vi.mocked(authApi.registerVendor).mockResolvedValue(undefined as never)
    const renderWidget = installRecaptcha()

    window.history.replaceState({}, '', '/register')
    renderApp()
    await completeRegistrationForm(renderWidget)
    fireEvent.click(screen.getByRole('button', { name: /create owner account/i }))

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Verify your email' })).toBeVisible())
    expect(authApi.registerVendor).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'Vendor Owner',
        mobileE164: '+639171234567',
      }),
      { recaptchaToken: 'checkbox-token' },
    )
    expect(vi.mocked(authApi.registerVendor).mock.calls[0]?.[0]).not.toHaveProperty('businessName')
    expect(await screen.findByRole('textbox', { name: 'Email address' })).toHaveValue('vendor@example.test')
    expect(window.location.search).toBe('')
    expect(screen.queryByLabelText(/Business or store name/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Review the highlighted fields/i)).not.toBeInTheDocument()
  })
})

function installRecaptcha() {
  vi.stubEnv('VITE_RECAPTCHA_SITE_KEY', 'test-site')
  const renderWidget = vi.fn((_container: HTMLElement, _parameters: Record<string, unknown>) => 31)
  window.grecaptcha = {
    enterprise: {
      ready: (callback) => callback(),
      render: renderWidget,
      reset: vi.fn(),
    },
  }
  return renderWidget
}

async function completeRegistrationForm(renderWidget: ReturnType<typeof installRecaptcha>) {
  await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce())
  const parameters = renderWidget.mock.calls[0]?.[1] as Record<string, unknown>
  act(() => (parameters.callback as (token: string) => void)('checkbox-token'))

  fireEvent.change(screen.getByLabelText(/Account Owner Name/i), { target: { value: 'Vendor Owner' } })
  fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'vendor@example.test' } })
  fireEvent.change(screen.getByLabelText(/Mobile number/i, { selector: 'input' }), { target: { value: '+639171234567' } })
  fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'SecurePassword1' } })
  fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'SecurePassword1' } })
  fireEvent.click(screen.getByLabelText(/I accept the versioned/i))
  fireEvent.click(screen.getByLabelText(/I acknowledge the separate/i))
}

async function completeInvitationForm(renderWidget: ReturnType<typeof installRecaptcha>) {
  await waitFor(() => expect(renderWidget).toHaveBeenCalledOnce())
  const parameters = renderWidget.mock.calls[0]?.[1] as Record<string, unknown>
  act(() => (parameters.callback as (token: string) => void)('invitation-checkbox-token'))
  fireEvent.change(screen.getByLabelText(/Invited email/i), { target: { value: 'employee@example.test' } })
  fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Test Employee' } })
  fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'ValidPassword123' } })
  fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'ValidPassword123' } })
}

function validationError(details: Record<string, string[]>): ResponseError {
  return new ResponseError(new Response(JSON.stringify({
    data: null,
    meta: {},
    errors: [{ code: 'VALIDATION_FAILED', message: 'Review the highlighted fields and try again.', details }],
  }), { status: 422, headers: { 'Content-Type': 'application/json' } }))
}
