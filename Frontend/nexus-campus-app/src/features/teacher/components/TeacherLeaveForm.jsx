import { useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'

const leaveTypes = ['Casual leave', 'Sick leave', 'Half-day leave', 'Other']

function formatLeaveDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function TeacherLeaveForm({
  teacherName,
  requests,
  onSubmit,
  recipientLabel = 'batch coordinator',
}) {
  const [leaveType, setLeaveType] = useState(leaveTypes[0])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [halfDayPeriod, setHalfDayPeriod] = useState('Morning')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!startDate || !endDate || !reason.trim()) {
      setError('Choose the leave dates and provide a reason.')
      return
    }
    if (endDate < startDate) {
      setError('The end date must be on or after the start date.')
      return
    }

    try {
      onSubmit({
        teacherName,
        leaveType,
        startDate,
        endDate,
        halfDayPeriod: leaveType === 'Half-day leave' ? halfDayPeriod : '',
        reason: reason.trim(),
      })
      setSuccess(`Your leave request was submitted to the ${recipientLabel}.`)
      setReason('')
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div>
          <h2 className="text-xl font-semibold">Apply for leave</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            Demo requests are sent to the {recipientLabel}.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium">
            Leave type
            <select
              value={leaveType}
              onChange={(event) => setLeaveType(event.target.value)}
              className={workspaceStyles.input}
            >
              {leaveTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              First day
              <input
                type="date"
                required
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className={workspaceStyles.input}
              />
            </label>
            <label className="block text-sm font-medium">
              Last day
              <input
                type="date"
                required
                min={startDate || undefined}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className={workspaceStyles.input}
              />
            </label>
          </div>

          {leaveType === 'Half-day leave' && (
            <label className="block text-sm font-medium">
              Half-day period
              <select
                value={halfDayPeriod}
                onChange={(event) => setHalfDayPeriod(event.target.value)}
                className={workspaceStyles.input}
              >
                <option>Morning</option>
                <option>Afternoon</option>
              </select>
            </label>
          )}

          <label className="block text-sm font-medium">
            Reason
            <textarea
              required
              rows={4}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Add a short reason for your request"
              className={workspaceStyles.input}
            />
          </label>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          {success && <p role="status" className="text-sm text-green-700">{success}</p>}
          <button type="submit" className={`rounded-xl px-5 py-3 text-sm font-semibold ${workspaceStyles.primaryButton}`}>
            Submit leave request
          </button>
        </form>
      </section>

      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <h2 className="text-xl font-semibold">Your requests</h2>
        <div className="mt-4 space-y-3">
          {requests.length === 0 && (
            <p className={`text-sm ${workspaceStyles.textMuted}`}>You have not submitted a leave request yet.</p>
          )}
          {requests.map((request) => (
            <article key={request.id} className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-semibold">{request.leaveType}</h3>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${workspaceStyles.textAccent}`}>
                  {request.status}
                </span>
              </div>
              <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
                {formatLeaveDate(request.startDate)}–{formatLeaveDate(request.endDate)}
                {request.halfDayPeriod ? ` · ${request.halfDayPeriod}` : ''}
              </p>
              <p className={`mt-2 text-sm ${workspaceStyles.textMuted}`}>{request.reason}</p>
              {request.responseMessage && (
                <p className={`mt-3 text-sm ${workspaceStyles.textBody}`}>
                  Response from the {recipientLabel}: {request.responseMessage}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
