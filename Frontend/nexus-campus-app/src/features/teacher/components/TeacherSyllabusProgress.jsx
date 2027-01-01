import { useEffect, useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import { syllabusAssignments, syllabusCourses } from '../data/syllabusData.js'
import {
  initializeSyllabusProgress,
  markSyllabusTopicComplete,
  reportSyllabusProgress,
  summarizeSyllabusAssignment,
} from '../data/syllabusProgress.js'
import { progressReasons } from '../data/syllabusData.js'

const teacherAssignments = syllabusAssignments.filter((assignment) => assignment.teacherId === 'current-teacher')

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ProgressCheckIn({ assignment, module, summary, instituteSlug, today, onUpdate }) {
  const [reason, setReason] = useState(progressReasons[0])
  const [details, setDetails] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    try {
      onUpdate(reportSyllabusProgress(
        instituteSlug,
        assignment,
        module.id,
        reason,
        details,
        today,
      ))
    } catch (submitError) {
      setError(submitError.message)
    }
  }

  return (
    <div className={`mt-4 rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
      {summary.status === 'Progress update due' ? (
        <>
          <p className="text-sm font-semibold">Six-day progress check-in due</p>
          <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>
            Some topics are still open. Share a reason so the coordinator can see the progress update.
          </p>
          <form onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:grid-cols-[minmax(10rem,0.7fr)_minmax(12rem,1fr)_auto] sm:items-end">
            <label className="text-sm font-medium">
              Reason
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className={workspaceStyles.input}
              >
                {progressReasons.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            {reason === 'Other' && (
              <label className="text-sm font-medium sm:col-span-2">
                Details
                <input
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  maxLength={240}
                  required
                  className={workspaceStyles.input}
                />
              </label>
            )}
            <button type="submit" className={`rounded-xl px-4 py-3 text-sm font-semibold ${workspaceStyles.secondaryButton}`}>
              Send progress update
            </button>
          </form>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        </>
      ) : (
        <p role="status" className={`text-sm ${workspaceStyles.textBody}`}>
          {summary.lastReport
            ? `Check-in received: ${summary.lastReport.reason}${summary.lastReport.details ? ` · ${summary.lastReport.details}` : ''} · Next check-in ${formatDate(summary.dueDate)}`
            : `Six-day progress check-in due ${formatDate(summary.dueDate)} if this module is still incomplete.`}
        </p>
      )}
    </div>
  )
}

export default function TeacherSyllabusProgress({ teacherName, instituteSlug, today }) {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(teacherAssignments[0]?.id || '')
  const [progress, setProgress] = useState({})
  const [error, setError] = useState('')
  const assignment = teacherAssignments.find((item) => item.id === selectedAssignmentId) || teacherAssignments[0]
  const course = syllabusCourses.find((item) => item.id === assignment?.courseId)
  const summary = assignment ? summarizeSyllabusAssignment(assignment, progress, today) : null

  useEffect(() => {
    function loadProgress() {
      try {
        setProgress(initializeSyllabusProgress(instituteSlug, teacherAssignments, today))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadProgress()
    window.addEventListener('storage', loadProgress)
    return () => window.removeEventListener('storage', loadProgress)
  }, [instituteSlug, today])

  function updateProgress(nextProgress) {
    setProgress(nextProgress)
    setError('')
  }

  function handleTopicComplete(moduleId, topicId) {
    try {
      updateProgress(markSyllabusTopicComplete(
        instituteSlug,
        assignment,
        moduleId,
        topicId,
        today,
      ))
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  if (!assignment || !course || !summary) {
    return (
      <p className={`rounded-2xl p-5 text-sm ${workspaceStyles.surface} ${workspaceStyles.textMuted}`}>
        No demo syllabus assignments are available for this account.
      </p>
    )
  }

  const completedTopicIds = progress[assignment.id]?.completedTopicIds || []
  const completedModules = progress[assignment.id]?.completedAtByModule || {}

  return (
    <div className="space-y-5">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Syllabus progress</h2>
            <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
              Mark topics as you teach them. Completed topics cannot be unchecked.
            </p>
          </div>
          <label className="min-w-56 text-sm font-medium">
            Class and subject
            <select
              value={assignment.id}
              onChange={(event) => setSelectedAssignmentId(event.target.value)}
              className={workspaceStyles.input}
            >
              {teacherAssignments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.program} · Section {item.section} · {item.subject}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>Class</p>
            <p className="mt-2 font-semibold">{assignment.program} · Section {assignment.section} · {assignment.year}</p>
          </div>
          <div className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>Subject teacher</p>
            <p className="mt-2 font-semibold">{teacherName}</p>
          </div>
          <div className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>Overall syllabus</p>
            <p className="mt-2 font-semibold">{summary.completionPercent}% · {summary.completedCount} of {summary.totalTopics} topics</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10">
              <div className="h-full rounded-full bg-primary" style={{ width: `${summary.completionPercent}%` }} />
            </div>
          </div>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

      {course.modules.map((module, index) => {
        const previousModule = index > 0 ? course.modules[index - 1] : null
        const isLocked = previousModule && !completedModules[previousModule.id]
        const isComplete = Boolean(completedModules[module.id])
        const moduleTopicsComplete = module.topics.filter((topic) => completedTopicIds.includes(topic)).length
        const moduleSummary = {
          ...summary,
          status: isComplete ? 'Complete' : summary.activeModule?.id === module.id
            ? summary.status
            : 'In progress',
          dueDate: isComplete ? null : summary.activeModule?.id === module.id ? summary.dueDate : null,
        }

        return (
          <section key={module.id} className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>
                  {isComplete ? 'Completed' : isLocked ? 'Locked · finish the previous module first' : `Module ${index + 1}`}
                </p>
                <h3 className="mt-2 text-lg font-semibold">{module.title}</h3>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`}>
                {moduleTopicsComplete}/{module.topics.length} topics
              </span>
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {module.topics.map((topic) => {
                const topicIsComplete = completedTopicIds.includes(topic)

                return (
                  <li key={topic}>
                    <button
                      type="button"
                      disabled={topicIsComplete || isLocked || isComplete}
                      onClick={() => handleTopicComplete(module.id, topic)}
                      className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm ${
                        topicIsComplete
                          ? `${workspaceStyles.border} ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`
                          : `${workspaceStyles.border} ${workspaceStyles.surface} hover:bg-soft disabled:cursor-not-allowed`
                      }`}
                    >
                      <span>{topic}</span>
                      <span className="shrink-0 text-xs font-semibold">
                        {topicIsComplete ? 'Completed' : isLocked ? 'Locked' : 'Mark complete'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            {!isLocked && !isComplete && summary.activeModule?.id === module.id && (
              <ProgressCheckIn
                assignment={assignment}
                module={module}
                summary={moduleSummary}
                instituteSlug={instituteSlug}
                today={today}
                onUpdate={updateProgress}
              />
            )}
            {isComplete && (
              <p role="status" className={`mt-4 text-sm font-medium ${workspaceStyles.textAccent}`}>
                Module complete · {formatDate(completedModules[module.id])}
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
