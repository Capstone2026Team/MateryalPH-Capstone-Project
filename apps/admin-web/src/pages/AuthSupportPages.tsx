import { AsyncLoading } from '@materyalph/web-ui'
import { BackNavigation, AuthenticatorCodeField, Button, Field, PasswordRecoveryFlow, StatusMessage } from '@materyalph/web-ui'
import { QRCodeSVG } from 'qrcode.react'
import { downloadRecoveryCodes } from '../lib/recovery-codes'
import { ShieldCheck } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import { AdminAuthShell } from '../components/AdminAuthShell'
import {
  completeMfaChallenge,
  confirmMfaEnrollment,
  completePasswordRecovery,
  getMfaStatus,
  readableApiError,
  recoverMfaChallenge,
  requestPasswordRecovery,
  resendRiskChallenge,
  startMfaEnrollment,
  verifyPasswordRecovery,
} from '../lib/auth-api'

type Enrollment = { secret: string; provisioningUri: string }
type MfaStep =
  | { kind: 'loading' }
  | { kind: 'unavailable'; message: string }
  | { kind: 'challenge' }
  | { kind: 'enrollment'; data: Enrollment }

export function AdminMfaPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<MfaStep>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const status = await getMfaStatus()
        // Strict Mode re-runs this effect. Only the active run may start enrollment.
        if (!active) return
        const enrollmentRequired = status.data?.mfaEnrollmentRequired
        if (enrollmentRequired === false) {
          setStep({ kind: 'challenge' })
          return
        }
        if (enrollmentRequired !== true) throw new Error('The sign-in security step could not be determined.')

        const { data } = await startMfaEnrollment()
        if (!data?.secret || !data.provisioningUri) throw new Error('Authenticator setup could not be loaded.')
        if (active) setStep({ kind: 'enrollment', data })
      } catch (error) {
        if (!active) return
        const message = await readableApiError(error)
        if (active) setStep({ kind: 'unavailable', message })
      }
    })()
    return () => { active = false }
  }, [attempt])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || (step.kind !== 'enrollment' && step.kind !== 'challenge')) return
    setBusy(true)
    setMessage(null)
    const data = new FormData(event.currentTarget)
    try {
      const response = step.kind === 'enrollment'
        ? await confirmMfaEnrollment(String(data.get('code')))
        : recoveryMode
          ? await recoverMfaChallenge(String(data.get('recovery_code')))
          : await completeMfaChallenge(String(data.get('code')))
      const codes = response.data.recoveryCodes
      if (codes?.length) setRecoveryCodes(codes)
      else navigate('/dashboard', { replace: true })
    } catch (error) {
      setMessage(await readableApiError(error))
    } finally {
      setBusy(false)
    }
  }

  if (recoveryCodes) return <AdminAuthShell title="Save your recovery codes" description="Each code works once. Store this replacement set offline; it will not be shown again."><div className="recovery-codes" aria-label="One-time recovery codes">{recoveryCodes.map((code) => <code key={code}>{code}</code>)}</div><Button className="w-full" variant="secondary" onClick={() => downloadRecoveryCodes(recoveryCodes)}>Download recovery codes (.txt)</Button><Button className="w-full" onClick={() => navigate('/dashboard', { replace: true })}>I saved these codes</Button></AdminAuthShell>

  const cancelSignIn = <BackNavigation><Link className="admin-return admin-return--centered" to="/login">Cancel and sign in again</Link></BackNavigation>
  if (step.kind === 'loading' || step.kind === 'unavailable') return <AdminAuthShell title="Checking your security setup" description="Load the security step required for this sign-in.">
    {step.kind === 'loading' ? <AsyncLoading compact label="Loading your security step…" /> : <>
      <StatusMessage tone="error">{step.message}</StatusMessage>
      <Button className="w-full" variant="secondary" onClick={() => { setStep({ kind: 'loading' }); setAttempt(value => value + 1) }}>Try again</Button>
    </>}
    {cancelSignIn}
  </AdminAuthShell>

  const enrollment = step.kind === 'enrollment' ? step.data : null
  return <AdminAuthShell title={enrollment ? 'Secure your Admin account' : 'Verify it is you'} description={enrollment ? 'All Admin accounts require an authenticator before portal access.' : 'Enter the current code from your authenticator app.'}>
    <form onSubmit={submit}>
      {enrollment && <div className="enrollment-secret">
        <ShieldCheck aria-hidden="true" />
        <p>Add this account in your authenticator app, then enter its six-digit code.</p>
        <div className="flex justify-center bg-surface-primary p-4"><QRCodeSVG value={enrollment.provisioningUri} size={208} level="M" marginSize={4} title="Authenticator setup QR code" role="img" /></div>
        <p>Or enter this manual setup key:</p>
        <code>{enrollment.secret}</code>
        <details><summary>Manual provisioning address</summary><code>{enrollment.provisioningUri}</code></details>
      </div>}
      {recoveryMode
        ? <Field error={message ?? ''} label="Recovery code" name="recovery_code" autoComplete="one-time-code" disabled={busy} required />
        : <AuthenticatorCodeField error={message ?? ''} label="Six-digit authenticator code" name="code" disabled={busy} required />}
      <Button className="w-full" type="submit" disabled={busy}>{busy ? 'Verifying…' : enrollment ? 'Enroll and continue' : 'Verify and continue'}</Button>
      {!enrollment && <Button className="w-full" variant="quiet" disabled={busy} onClick={() => { setRecoveryMode(value => !value); setMessage(null) }}>{recoveryMode ? 'Use authenticator code' : 'Use a recovery code'}</Button>}
      {cancelSignIn}
    </form>
  </AdminAuthShell>
}

export function AdminForgotPasswordPage() {
  return <AdminPasswordRecovery />
}

export function AdminResetPasswordPage() {
  return <AdminPasswordRecovery initialCodeEntry />
}

function AdminPasswordRecovery({ initialCodeEntry = false }: { initialCodeEntry?: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const state: unknown = location.state
  const email = typeof state === 'object' && state !== null && 'email' in state && typeof state.email === 'string' ? state.email : searchParams.get('email') ?? ''

  return <AdminAuthShell title="Recover Admin access" description="Verify your identity and set a new password for your invited Admin account.">
    <PasswordRecoveryFlow portal="admin" initialEmail={email} initialCodeEntry={initialCodeEntry}
      requestCode={async (address, evidence) => (await requestPasswordRecovery(address, evidence)).data}
      verifyIdentity={async input => {
        const result = await verifyPasswordRecovery(input)
        if (!result.data.verified) throw new Error('Your identity could not be verified. Try again.')
        return result.data
      }}
      completePassword={completePasswordRecovery} resendSecurityCode={resendRiskChallenge} readableError={readableApiError}
      onDownloadCodes={downloadRecoveryCodes} onComplete={() => navigate('/login?reset=success', { replace: true })} />
    <BackNavigation><Link className="admin-return admin-return--centered" to="/login">Back to sign in</Link></BackNavigation>
  </AdminAuthShell>
}
