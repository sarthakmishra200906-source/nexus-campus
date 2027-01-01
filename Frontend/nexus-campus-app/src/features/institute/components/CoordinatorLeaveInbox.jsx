import { useEffect, useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import {
  getCoordinatorLeaveRequests,
  updateCoordinatorLeaveRequest,
} from '../../teacher/data/teacherLeaveRequests.js'

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function RequestCard({ request, onUpdate }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function respond(status) {
    setError('')
    try {
      onUpdate(request.id, status, message)
      setMessage('')
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  return (
    <article className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>
            {request.requesterRole === 'batch_coordinator' ? 'Batch coordinator' : 'Campus staff'}
            {' · '}{request.leaveType}{request.halfDayPeriod ? ` · ${request.halfDayPeriod}` : ''}
          </p>
          <h3 className="mt-2 font-semibold">{request.teacherName}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          request.status === 'Pending'
            ? 'bg-amber-100 text-amber-900'
            : `${workspaceStyles.surface} ${workspaceStyles.textAccent}`
        }`}>
          {request.status}
        </span>
      </div>
      <p className={`mt-3 text-sm ${workspaceStyles.textBody}`}>
        {formatDate(request.startDate)}–{formatDate(request.endDate)}
      </p>
      <p className={`mt-2 text-sm ${workspaceStyles.textMuted}`}>{request.reason}</p>
      {request.status === 'Pending' ? (
        <div className="mt-4">
          <label className="block text-sm font-medium">
            Message to applicant (required)
            <textarea
              rows={2}
              maxLength={300}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={workspaceStyles.input}
            />
          </label>
          {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!message.trim()}
              onClick={() => respond('Approved')}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.primaryButton}`}
            >
              Approve with message
            </button>
            <button
              type="button"
              disabled={!message.trim()}
              onClick={() => respond('Declined')}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.secondaryButton}`}
            >
              Decline with message
            </button>
          </div>
        </div>
      ) : (
        <p className={`mt-4 rounded-lg p-3 text-sm ${workspaceStyles.surface} ${workspaceStyles.textBody}`}>
          Admin message: {request.responseMessage || 'No response message saved.'}
        </p>
      )}
    </article>
  )
}

export default function CoordinatorLeaveInbox({ instituteSlug }) {
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')
  const pendingCount = requests.filter((request) => request.status === 'Pending').length

  useEffect(() => {
    function loadRequests() {
      try {
        setRequests(getCoordinatorLeaveRequests(instituteSlug))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadRequests()
    window.addEventListener('storage', loadRequests)
    return () => window.removeEventListener('storage', loadRequests)
  }, [instituteSlug])

  function handleUpdate(requestId, status, message) {
    setRequests(updateCoordinatorLeaveRequest(requestId, status, message, instituteSlug))
  }

  return (
    <section className={`mt-7 rounded-2xl p-5 sm:p-7 ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Batch coordinator leave requests</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            Review coordinator leave applications and reply with a decision message.
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`}>
          {pendingCount} pending
        </span>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      <div className="mt-5 space-y-4">
        {requests.length === 0 && (
          <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            No batch coordinator leave requests have been submitted.
          </p>
        )}
        {requests.map((request) => (
          <RequestCard key={request.id} request={request} onUpdate={handleUpdate} />
        ))}
      </div>
      <p className={`mt-4 text-xs ${workspaceStyles.textMuted}`}>
        Requests are saved in this browser for the local demo and are not sent to the API.
      </p>
    </section>
  )
}
