import { useEffect, useMemo, useState } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import { syllabusAssignments } from '../../teacher/data/syllabusData.js'
import {
  initializeSyllabusProgress,
  summarizeSyllabusAssignment,
} from '../../teacher/data/syllabusProgress.js'

export default function CoordinatorSyllabusOverview({ instituteSlug, programId, coordinatorName, today }) {
  const [progress, setProgress] = useState({})
  const [error, setError] = useState('')
  const assignments = useMemo(
    () => syllabusAssignments.filter((item) => item.programId === programId),
    [programId],
  )
  const summaries = assignments.map((assignment) => ({
    assignment,
    summary: summarizeSyllabusAssignment(assignment, progress, today),
    teacherName: assignment.teacherId === 'current-teacher' ? coordinatorName : assignment.teacherId,
  }))
  const averageProgress = summaries.length
    ? Math.round(summaries.reduce((total, row) => total + row.summary.completionPercent, 0) / summaries.length)
    : 0
  const completeCount = summaries.filter((row) => row.summary.status === 'Complete').length
  const updatesDueCount = summaries.filter((row) => row.summary.status === 'Progress update due').length

  useEffect(() => {
    function loadProgress() {
      try {
        setProgress(initializeSyllabusProgress(instituteSlug, assignments, today))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadProgress()
    window.addEventListener('storage', loadProgress)
    return () => window.removeEventListener('storage', loadProgress)
  }, [assignments, instituteSlug, today])

  return (
    <div className="space-y-5">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div>
          <h2 className="text-xl font-semibold">Syllabus progress · {assignments[0]?.program}</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            Demo completion updates by teacher, class, and subject. Percentages average completed topics.
          </p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <SummaryCard label="Average syllabus completed" value={`${averageProgress}%`} />
          <SummaryCard label="Subjects completed" value={`${completeCount}/${summaries.length}`} />
          <SummaryCard label="Progress updates due" value={String(updatesDueCount)} />
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

      <section className={`overflow-hidden rounded-2xl ${workspaceStyles.surface}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className={workspaceStyles.subtleSurface}>
                {['Class', 'Subject', 'Teacher', 'Progress', 'Current module', 'Status / latest update'].map((heading) => (
                  <th key={heading} scope="col" className={`border px-4 py-3 font-semibold ${workspaceStyles.border}`}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summaries.map(({ assignment, summary, teacherName }) => (
                <tr key={assignment.id}>
                  <th scope="row" className={`border px-4 py-4 font-medium ${workspaceStyles.border}`}>
                    {assignment.program} · Section {assignment.section} · {assignment.year}
                  </th>
                  <td className={`border px-4 py-4 ${workspaceStyles.border}`}>{assignment.subject}</td>
                  <td className={`border px-4 py-4 ${workspaceStyles.border}`}>{teacherName}</td>
                  <td className={`border px-4 py-4 ${workspaceStyles.border}`}>
                    {summary.completionPercent}% · {summary.completedCount}/{summary.totalTopics}
                  </td>
                  <td className={`border px-4 py-4 ${workspaceStyles.border}`}>
                    {summary.activeModule?.title || 'All modules complete'}
                  </td>
                  <td className={`border px-4 py-4 ${workspaceStyles.border}`}>
                    <p className="font-medium">{summary.status}</p>
                    {summary.lastReport && (
                      <p className={`mt-1 max-w-64 text-xs ${workspaceStyles.textMuted}`}>
                        {summary.lastReport.reason}
                        {summary.lastReport.details ? ` · ${summary.lastReport.details}` : ''}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`px-5 py-3 text-xs ${workspaceStyles.textMuted}`}>
          Use this overview to spot subjects that may need additional teaching time. All assignments and progress are local demo data.
        </p>
      </section>
    </div>
  )
}

function SummaryCard({ label, value }) {
  return (
    <div className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  )
}
