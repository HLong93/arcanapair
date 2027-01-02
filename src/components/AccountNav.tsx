'use client'
import {type FormEvent, useId, useRef, useState} from 'react'
import {requestRecoveryEmail, useBilling} from '../billing'
import './account-nav.css'

export function AccountNav() {
  const {account, guest, grants, access, credits} = useBilling()
  const backupEmailId = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [backupEmail, setBackupEmail] = useState('')
  const [backupBusy, setBackupBusy] = useState(false)
  const [backupResult, setBackupResult] = useState<{code?: string; message: string; isError?: boolean} | null>(null)

  async function signOut() {
    setBusy(true)
    try {
      const response = await fetch('/api/pay/logout', {method:'POST', headers:{'Content-Type':'application/json'}, body:'{}'})
      if (!response.ok) throw Error()
      location.reload()
    } catch {
      setBusy(false)
      setError(true)
    }
  }

  async function handleBackupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = backupEmail.trim()
    if (!email || backupBusy) return
    setBackupBusy(true)
    setBackupResult(null)
    const res = await requestRecoveryEmail(email)
    setBackupBusy(false)
    if (!res.ok) {
      setBackupResult({
        isError: true,
        message: res.error === 'invalid_email'
          ? 'Enter a valid email address.'
          : 'Could not create backup link. Try again.',
      })
      return
    }
    setBackupEmail('')
    setBackupResult({
      code: res.code,
      message: res.emailed
        ? 'Recovery link sent to your email. Save this backup code too:'
        : 'Backup code created (save it now — email delivery is currently unavailable):',
    })
  }

  const icon = <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="7.5" r="3.75"/><path d="M4.5 20.5v-1.6a7.5 7.5 0 0 1 15 0v1.6"/></svg>
  const summarySource = access.length > 0 ? access : grants
  const summary = summarySource.map(s =>
    s === 'csv'
      ? credits + ' CSV batches left'
      : s === 'pro'
        ? 'LoopBatch Pro'
        : s.replace('_birthday', ' + Birthday').replace(/^./, c => c.toUpperCase()) + ' report'
  ).join(', ')

  if (!account) {
    if (!guest && grants.length === 0) {
      return <a className="purchase-nav" href="/api/pay/account" title="Sign in with Google">{icon}Sign in</a>
    }
    return <>
      <button type="button" className="purchase-nav" aria-haspopup="dialog" onClick={() => panel.current?.showModal()}>{icon}Unlocked</button>
      <dialog className="purchase-panel" ref={panel} aria-label="Your unlocked editions" onClick={e => { if (e.target === panel.current) panel.current.close() }}>
        <div className="ap-panel-body">
          <span className="ap-sheet-handle" aria-hidden="true"/>
          <svg className="ap-panel-dial" viewBox="0 0 160 160" fill="none" aria-hidden="true">
            <circle cx="124" cy="36" r="76" stroke="currentColor" strokeWidth=".9"/>
            <circle cx="124" cy="36" r="64" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 5"/>
            <circle cx="124" cy="36" r="46" stroke="currentColor" strokeWidth=".8"/>
            <rect x="96" y="8" width="56" height="56" stroke="currentColor" strokeWidth=".75"/>
            <rect x="96" y="8" width="56" height="56" transform="rotate(45 124 36)" stroke="currentColor" strokeWidth=".75"/>
          </svg>
          <div className="ap-panel-head">
            <div className="ap-panel-title">
              <svg className="ap-panel-seal" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect x="6.5" y="6.5" width="15" height="15" stroke="currentColor" strokeWidth="1.25"/>
                <rect x="6.5" y="6.5" width="15" height="15" transform="rotate(45 14 14)" stroke="currentColor" strokeWidth="1.25"/>
                <circle cx="14" cy="14" r="4.5" stroke="currentColor" strokeWidth="1.1"/>
                <circle cx="14" cy="14" r="1.25" fill="currentColor"/>
              </svg>
              <strong>Unlocked</strong>
            </div>
            <button type="button" aria-label="Close panel" onClick={() => panel.current?.close()}>
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/></svg>
            </button>
          </div>
          <p className="ap-account-label">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M6 0.8L7.4 4.6L11.2 6L7.4 7.4L6 11.2L4.6 7.4L0.8 6L4.6 4.6Z"/></svg>
            <span>Active in this browser (no sign-in required)</span>
          </p>
          <div className="ap-panel-rule" aria-hidden="true"><span/></div>
          <div className="ap-ledger">
            <h3>Unlocked Editions</h3>
            <p>{summary || 'Active edition'}</p>
          </div>
          <form className="ap-backup-form" onSubmit={handleBackupSubmit}>
            <label htmlFor={backupEmailId}>Email backup recovery link</label>
            <div className="ap-backup-row">
              <input
                id={backupEmailId}
                type="email"
                required
                data-clarity-mask="true"
                placeholder="you@example.com"
                value={backupEmail}
                onChange={e => setBackupEmail(e.target.value)}
              />
              <button type="submit" disabled={backupBusy}>
                {backupBusy ? 'Saving…' : 'Send'}
              </button>
            </div>
            {backupResult && (
              <p className={backupResult.isError ? 'ap-panel-error' : 'ap-backup-note'} role="status">
                {backupResult.message}
                {backupResult.code && <code className="ap-backup-code">{backupResult.code}</code>}
              </p>
            )}
          </form>
          <a className="ap-restore-link" href="/pricing/#restore">
            <span>Restore on another device</span>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4"/></svg>
          </a>
          <div className="ap-panel-foot">
            <a href="/api/pay/account" className="ap-secondary-google">Sign in with Google</a>
          </div>
        </div>
      </dialog>
    </>
  }

  return <>
    <button type="button" className="purchase-nav" aria-haspopup="dialog" onClick={() => panel.current?.showModal()}>{icon}Account</button>
    <dialog className="purchase-panel" ref={panel} aria-label="Your account" onClick={e => { if (e.target === panel.current) panel.current.close() }}>
      <div className="ap-panel-body">
        <span className="ap-sheet-handle" aria-hidden="true"/>
        <svg className="ap-panel-dial" viewBox="0 0 160 160" fill="none" aria-hidden="true">
          <circle cx="124" cy="36" r="76" stroke="currentColor" strokeWidth=".9"/>
          <circle cx="124" cy="36" r="64" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 5"/>
          <circle cx="124" cy="36" r="46" stroke="currentColor" strokeWidth=".8"/>
          <rect x="96" y="8" width="56" height="56" stroke="currentColor" strokeWidth=".75"/>
          <rect x="96" y="8" width="56" height="56" transform="rotate(45 124 36)" stroke="currentColor" strokeWidth=".75"/>
        </svg>
        <div className="ap-panel-head">
          <div className="ap-panel-title">
            <svg className="ap-panel-seal" width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="6.5" y="6.5" width="15" height="15" stroke="currentColor" strokeWidth="1.25"/>
              <rect x="6.5" y="6.5" width="15" height="15" transform="rotate(45 14 14)" stroke="currentColor" strokeWidth="1.25"/>
              <circle cx="14" cy="14" r="4.5" stroke="currentColor" strokeWidth="1.1"/>
              <circle cx="14" cy="14" r="1.25" fill="currentColor"/>
            </svg>
            <strong>Your account</strong>
          </div>
          <button type="button" aria-label="Close account" onClick={() => panel.current?.close()}>
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/></svg>
          </button>
        </div>
        <p className="ap-account-label">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M6 0.8L7.4 4.6L11.2 6L7.4 7.4L6 11.2L4.6 7.4L0.8 6L4.6 4.6Z"/></svg>
          <span>{account.label}</span>
        </p>
        <div className="ap-panel-rule" aria-hidden="true"><span/></div>
        <div className="ap-ledger">
          <h3>Purchases</h3>
          <p>{summary || 'No active purchases'}</p>
        </div>
        <a className="ap-restore-link" href="/api/pay/account">
          <span>Restore purchases</span>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4"/></svg>
        </a>
        <div className="ap-panel-foot">
          <button type="button" disabled={busy} onClick={signOut}>Sign out</button>
          {error && <p className="ap-panel-error" role="alert">Could not sign out. Try again.</p>}
        </div>
      </div>
    </dialog>
  </>
}
