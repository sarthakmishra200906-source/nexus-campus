import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../services/authApi.js'
import { workspaceStyles } from '../../../shared/theme.js'

function roleLabel(role) {
  return role.replaceAll('_', ' ')
}

function TemporaryCredentials({ result, onDismiss }) {
  if (!result) return null
  const resetUser = result.user || result.request

  return (
    <section className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">Copy this temporary password now</h3>
          <p className="mt-1">{result.message}</p>
        </div>
        <button type="button" onClick={onDismiss} className="font-semibold underline">Dismiss</button>
      </div>
      {resetUser?.name && <p className="mt-3"><strong>Name:</strong> {resetUser.name}</p>}
      <p className="mt-1 break-all"><strong>Email:</strong> {result.credentials.email}</p>
      <p className="mt-1 break-all font-mono"><strong>Temporary password:</strong> {result.credentials.password}</p>
      {resetUser?.role && <p className="mt-1 capitalize"><strong>Role:</strong> {roleLabel(resetUser.role)}</p>}
    </section>
  )
}

export default function PasswordResetPanel({ allowDirectReset = false }) {
  const [requests, setRequests] = useState(null)
  const [error, setError] = useState('')
  const [requestLoadError, setRequestLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [activeRequestId, setActiveRequestId] = useState('')
  const [issuedCredentials, setIssuedCredentials] = useState(null)
  const [targetEmail, setTargetEmail] = useState('')
  const [isDirectResetting, setIsDirectResetting] = useState(false)

  const loadRequests = useCallback(async () => {
    try {
      const result = await apiRequest('/api/password-resets/pending')
      setRequestLoadError('')
      setRequests(result.requests)
    } catch (loadError) {
      setRequestLoadError(loadError.message)
      setRequests([])
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    apiRequest('/api/password-resets/pending')
      .then((result) => {
        if (!isMounted) return
        setRequestLoadError('')
        setRequests(result.requests)
      })
      .catch((loadError) => {
        if (!isMounted) return
        setRequestLoadError(loadError.message)
        setRequests([])
      })

    return () => {
      isMounted = false
    }
  }, [])

  async function decideRequest(resetRequest, action) {
    setError('')
    setNotice('')
    setIssuedCredentials(null)
    setActiveRequestId(resetRequest.id)
    try {
      const result = await apiRequest(
        `/api/password-resets/${encodeURIComponent(resetRequest.id)}/${action}`,
        { method: 'POST' },
      )
      if (action === 'approve') {
        setIssuedCredentials(result)
      } else {
        setNotice(`Reset request for ${resetRequest.email} was rejected.`)
      }
      await loadRequests()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setActiveRequestId('')
    }
  }

  async function resetAnyAccount(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIssuedCredentials(null)
    setIsDirectResetting(true)
    try {
      const result = await apiRequest('/api/super-admin/password-resets', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail }),
      })
      setIssuedCredentials(result)
      setTargetEmail('')
    } catch (resetError) {
      setError(resetError.message)
    } finally {
      setIsDirectResetting(false)
    }
  }

  return (
    <section className={`rounded-2xl p-5 sm:p-7 ${workspaceStyles.surface}`}>
      <h2 className="text-xl font-semibold">Password reset management</h2>
      <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
        Approving a request generates a temporary password shown only to you.
      </p>

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}

      {allowDirectReset && (
        <form className={`mt-5 grid gap-3 rounded-xl p-4 sm:grid-cols-[1fr_auto] ${workspaceStyles.subtleSurface}`} onSubmit={resetAnyAccount}>
          <label className="text-sm font-medium">
            Reset any account without approval
            <input
              className={workspaceStyles.input}
              type="email"
              value={targetEmail}
              onChange={(event) => setTargetEmail(event.target.value)}
              placeholder="Account email"
              required
            />
          </label>
          <button
            type="submit"
            disabled={isDirectResetting}
            className={`self-end rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.primaryButton}`}
          >
            {isDirectResetting ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      )}

      <TemporaryCredentials result={issuedCredentials} onDismiss={() => setIssuedCredentials(null)} />

      <div className={`mt-5 divide-y ${workspaceStyles.border}`}>
        {requests === null ? (
          <p role="status" className={`py-4 text-sm ${workspaceStyles.textBody}`}>Loading reset requests…</p>
        ) : requestLoadError ? (
          <p role="alert" className="py-4 text-sm text-red-700">{requestLoadError}</p>
        ) : requests.length === 0 ? (
          <p className={`py-4 text-sm ${workspaceStyles.textBody}`}>There are no pending password reset requests.</p>
        ) : (
          requests.map((resetRequest) => (
            <article key={resetRequest.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h3 className="font-semibold">{resetRequest.name}</h3>
                <p className={`mt-1 break-all text-sm ${workspaceStyles.textMuted}`}>
                  {resetRequest.email} · <span className="capitalize">{roleLabel(resetRequest.role)}</span>
                  {resetRequest.instituteName ? ` · ${resetRequest.instituteName}` : ''}
                </p>
                <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>
                  Requested {new Date(resetRequest.requestedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={Boolean(activeRequestId)}
                  onClick={() => void decideRequest(resetRequest, 'approve')}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.primaryButton}`}
                >
                  {activeRequestId === resetRequest.id ? 'Processing…' : 'Approve & reset'}
                </button>
                <button
                  type="button"
                  disabled={Boolean(activeRequestId)}
                  onClick={() => void decideRequest(resetRequest, 'reject')}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.secondaryButton}`}
                >
                  Reject
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
