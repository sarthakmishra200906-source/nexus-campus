import { useEffect, useMemo, useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import { getTeacherLeaveRequests } from '../../teacher/data/teacherLeaveRequests.js'
import { syllabusAssignments } from '../../teacher/data/syllabusData.js'
import { dateKey, weekdayIndex } from '../../teacher/data/teacherPortalData.js'
import {
  addExtraClassPlan,
  getExtraClassCandidates,
  getExtraClassPlans,
  getMonthlyExtraClassCount,
  isOnApprovedLeave,
  monthlyExtraClassLimit,
} from '../data/extraClassPlanning.js'

const classTimes = ['09:00', '11:00', '13:00']

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number)
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`
}

export default function ExtraClassPlanner({ programId, instituteSlug, teacherName, today }) {
  const [assignmentId, setAssignmentId] = useState('')
  const [date, setDate] = useState(() => dateKey(today))
  const [startTime, setStartTime] = useState(classTimes[0])
  const [selectedTeacherId, setSelectedTeacherId] = useState('')
  const [approvalNote, setApprovalNote] = useState('')
  const [confirmedOverride, setConfirmedOverride] = useState(false)
  const [plans, setPlans] = useState([])
  const [leaveRequests, setLeaveRequests] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const programAssignments = syllabusAssignments.filter((item) => item.programId === programId)
  const assignment = programAssignments.find((item) => item.id === assignmentId) || programAssignments[0]
  const candidates = useMemo(() => getExtraClassCandidates(teacherName), [teacherName])
  const selectedDate = new Date(`${date}T12:00:00`)
  const periodKey = `${weekdayIndex(selectedDate)}-${startTime}`
  const monthKey = date.slice(0, 7)
  const qualifiedCandidates = candidates.filter((candidate) => candidate.subjects.includes(assignment?.subject))
  const candidateOptions = qualifiedCandidates.map((candidate) => {
    const monthlyCount = getMonthlyExtraClassCount(candidate, plans, monthKey)
    const onLeave = isOnApprovedLeave(candidate.name, selectedDate, leaveRequests)
    const isAvailable = candidate.freePeriods.includes(periodKey) && !onLeave
    return { ...candidate, monthlyCount, onLeave, isAvailable }
  })
  const availableCandidates = candidateOptions
    .filter((candidate) => candidate.isAvailable)
    .sort((first, second) => first.monthlyCount - second.monthlyCount)
  const withinLimitCandidates = availableCandidates.filter(
    (candidate) => candidate.monthlyCount < monthlyExtraClassLimit,
  )
  const overLimitCandidates = availableCandidates.filter(
    (candidate) => candidate.monthlyCount >= monthlyExtraClassLimit,
  )
  const recommendedCandidate = withinLimitCandidates[0] || overLimitCandidates[0]
  const chosenCandidate = availableCandidates.find((candidate) => candidate.id === selectedTeacherId)
    || recommendedCandidate
  const needsOverride = Boolean(chosenCandidate && chosenCandidate.monthlyCount >= monthlyExtraClassLimit)

  useEffect(() => {
    function loadDemoData() {
      try {
        setPlans(getExtraClassPlans(instituteSlug))
        setLeaveRequests(getTeacherLeaveRequests(instituteSlug))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadDemoData()
    window.addEventListener('storage', loadDemoData)
    return () => window.removeEventListener('storage', loadDemoData)
  }, [instituteSlug])

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!assignment || !chosenCandidate) {
      setError('No qualified and available teacher was found for this class and period.')
      return
    }
    if (needsOverride && (!confirmedOverride || !approvalNote.trim())) {
      setError('Confirm the six-class exception and add a coordinator decision note.')
      return
    }

    try {
      const plan = addExtraClassPlan(instituteSlug, {
        assignmentId: assignment.id,
        program: assignment.program,
        section: assignment.section,
        subject: assignment.subject,
        date,
        startTime,
        teacherId: chosenCandidate.id,
        teacherName: chosenCandidate.name,
        monthlyCountBeforeAssignment: chosenCandidate.monthlyCount,
        decision: needsOverride ? 'Sixth-class exception approved' : 'Assigned within monthly limit',
        decisionNote: approvalNote.trim(),
      })
      setPlans((currentPlans) => [plan, ...currentPlans])
      setSuccess(`${chosenCandidate.name} was assigned to ${assignment.subject}, Section ${assignment.section}.`)
      setApprovalNote('')
      setConfirmedOverride(false)
      setSelectedTeacherId('')
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  return (
    <div className="space-y-6">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div>
          <h2 className="text-xl font-semibold">Plan an extra class</h2>
          <p className={`mt-1 max-w-3xl text-sm leading-6 ${workspaceStyles.textMuted}`}>
            Demo recommendations check subject qualification, a free period, approved leave, and the guideline of five extra classes per month.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 lg:grid-cols-2">
          <label className="text-sm font-medium">
            Class and subject
            <select
              value={assignment?.id || ''}
              onChange={(event) => {
                setAssignmentId(event.target.value)
                setSelectedTeacherId('')
              }}
              className={workspaceStyles.input}
            >
              {programAssignments.map((item) => (
                <option key={item.id} value={item.id}>
                  Section {item.section} · {item.year} · {item.subject}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Date
            <input
              type="date"
              required
              min={dateKey(today)}
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                setSelectedTeacherId('')
              }}
              className={workspaceStyles.input}
            />
          </label>
          <label className="text-sm font-medium">
            Free period
            <select
              value={startTime}
              onChange={(event) => {
                setStartTime(event.target.value)
                setSelectedTeacherId('')
              }}
              className={workspaceStyles.input}
            >
              {classTimes.map((time) => (
                <option key={time} value={time}>{formatTime(time)}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Qualified, available teacher
            <select
              value={chosenCandidate?.id || ''}
              onChange={(event) => setSelectedTeacherId(event.target.value)}
              disabled={availableCandidates.length === 0}
              className={workspaceStyles.input}
            >
              {availableCandidates.length === 0 && <option value="">No teacher available</option>}
              {availableCandidates.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} · {candidate.monthlyCount}/{monthlyExtraClassLimit} this month
                </option>
              ))}
            </select>
          </label>

          {chosenCandidate && (
            <div className={`rounded-xl p-4 text-sm lg:col-span-2 ${workspaceStyles.subtleSurface}`}>
              <p className="font-semibold">
                {needsOverride ? 'Monthly limit reached · coordinator decision required' : 'Recommended available teacher'}
              </p>
              <p className={`mt-1 ${workspaceStyles.textBody}`}>
                {chosenCandidate.name} is qualified for {assignment.subject}, available at {formatTime(startTime)}, and has taken {chosenCandidate.monthlyCount} extra {chosenCandidate.monthlyCount === 1 ? 'class' : 'classes'} this month.
              </p>
              {needsOverride && (
                <div className="mt-4 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={confirmedOverride}
                      onChange={(event) => setConfirmedOverride(event.target.checked)}
                    />
                    Approve a sixth class
                  </label>
                  <input
                    aria-label="Coordinator decision note"
                    value={approvalNote}
                    onChange={(event) => setApprovalNote(event.target.value)}
                    maxLength={240}
                    placeholder="Coordinator decision note"
                    className={workspaceStyles.input}
                  />
                </div>
              )}
            </div>
          )}

          {error && <p role="alert" className="text-sm text-red-700 lg:col-span-2">{error}</p>}
          {success && <p role="status" className="text-sm text-green-700 lg:col-span-2">{success}</p>}

          <button
            type="submit"
            disabled={!chosenCandidate || (needsOverride && (!confirmedOverride || !approvalNote.trim()))}
            className={`rounded-xl px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 lg:col-span-2 lg:justify-self-start ${workspaceStyles.primaryButton}`}
          >
            {needsOverride ? 'Approve and assign sixth class' : 'Assign extra class'}
          </button>
        </form>

        <div className="mt-6">
          <h3 className="font-semibold">Availability and workload checks</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {candidateOptions.map((candidate) => (
              <article key={candidate.id} className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h4 className="font-semibold">{candidate.name}</h4>
                  <span className={`text-xs font-semibold ${workspaceStyles.textAccent}`}>
                    {candidate.monthlyCount}/{monthlyExtraClassLimit} this month
                  </span>
                </div>
                <p className={`mt-2 text-xs ${workspaceStyles.textMuted}`}>
                  {candidate.isAvailable
                    ? candidate.monthlyCount >= monthlyExtraClassLimit
                      ? 'Qualified and free · over monthly guideline'
                      : 'Qualified and free for this period'
                    : candidate.onLeave
                      ? 'Unavailable · approved leave'
                      : 'Unavailable · no matching free period'}
                </p>
              </article>
            ))}
            {candidateOptions.length === 0 && (
              <p className={`rounded-xl p-4 text-sm ${workspaceStyles.textMuted}`}>
                No demo faculty is listed as qualified for this subject.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div>
          <h2 className="text-xl font-semibold">Extra classes this month</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            Demo monthly starting counts plus classes planned in this browser.
          </p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className={workspaceStyles.subtleSurface}>
                {['Teacher', 'Class and subject', 'Date and time', 'Monthly count', 'Decision'].map((heading) => (
                  <th key={heading} scope="col" className={`border px-4 py-3 font-semibold ${workspaceStyles.border}`}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => {
                const monthlyCount = getMonthlyExtraClassCount(candidate, plans, monthKey)
                const candidatePlans = plans.filter(
                  (plan) => plan.teacherId === candidate.id && plan.date.startsWith(monthKey),
                )
                return (
                  <tr key={candidate.id}>
                    <th scope="row" className={`border px-4 py-3 font-medium ${workspaceStyles.border}`}>{candidate.name}</th>
                    <td className={`border px-4 py-3 ${workspaceStyles.border}`}>
                      {candidatePlans.length
                        ? candidatePlans.map((plan) => `${plan.program} ${plan.section} · ${plan.subject}`).join(', ')
                        : candidate.monthlyBaseline > 0
                          ? `Sample baseline · ${candidate.monthlyBaseline} prior classes`
                          : 'No extra classes recorded this month'}
                    </td>
                    <td className={`border px-4 py-3 ${workspaceStyles.border}`}>
                      {candidatePlans.length
                        ? candidatePlans.map((plan) => `${plan.date} ${formatTime(plan.startTime)}`).join(', ')
                        : candidate.monthlyBaseline > 0 ? 'Dates not itemized in demo' : '—'}
                    </td>
                    <td className={`border px-4 py-3 ${workspaceStyles.border}`}>
                      {monthlyCount}/{monthlyExtraClassLimit}{monthlyCount > monthlyExtraClassLimit ? ' · exception' : ''}
                    </td>
                    <td className={`border px-4 py-3 ${workspaceStyles.border}`}>
                      {candidatePlans.length
                        ? candidatePlans.map((plan) => plan.decision).join(', ')
                        : candidate.monthlyBaseline > 0 ? 'Sample baseline' : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
