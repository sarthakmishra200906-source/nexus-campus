import { workspaceStyles } from '../../../shared/theme.js'
import { syllabusAssignments } from '../../teacher/data/syllabusData.js'

const cabins = {
  'current-teacher': 'C-12',
  'Prof. Dev Patel': 'A-216',
  'Dr. Meera Iyer': 'B-118',
  'Dr. Asha Rao': 'A-312',
  'Prof. Kabir Sen': 'A-214',
}

export default function CoordinatorTeacherDirectory({ programId, coordinatorName, classes }) {
  const assignments = syllabusAssignments.filter((item) => item.programId === programId)
  const teachers = classes
    ? classes.filter((lesson) => lesson.programId === programId).reduce((entries, lesson) => {
      const id = lesson.teacherEmail || lesson.teacherName
      const existing = entries.get(id) || {
        id,
        name: lesson.teacherName,
        subjects: new Set(),
        classes: new Set(),
        cabin: lesson.teacherCabin,
      }
      existing.subjects.add(lesson.subject)
      existing.classes.add(`${lesson.program} · Section ${lesson.section}`)
      entries.set(id, existing)
      return entries
    }, new Map())
    : assignments.reduce((entries, assignment) => {
      const id = assignment.teacherId
      const existing = entries.get(id) || {
        id,
        name: id === 'current-teacher' ? coordinatorName : id,
        subjects: new Set(),
        classes: new Set(),
        cabin: cabins[id],
      }
      existing.subjects.add(assignment.subject)
      existing.classes.add(`${assignment.program} · Section ${assignment.section}`)
      entries.set(id, existing)
      return entries
    }, new Map())
  const programName = classes?.find((lesson) => lesson.programId === programId)?.program
    || assignments[0]?.program

  return (
    <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
      <div>
        <h2 className="text-xl font-semibold">Teachers · {programName || 'assigned program'}</h2>
        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
          Teaching assignments and cabin locations for the selected program.
        </p>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[...teachers.values()].map((teacher) => (
          <article key={teacher.id} className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
            <h3 className="font-semibold">{teacher.name}</h3>
            <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
              {[...teacher.subjects].join(', ')}
            </p>
            <p className={`mt-2 text-sm ${workspaceStyles.textMuted}`}>
              {teacher.classes.size} assigned {teacher.classes.size === 1 ? 'class' : 'classes'}
            </p>
            <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Cabin {teacher.cabin || 'Not provided'}</p>
          </article>
        ))}
        {teachers.size === 0 && (
          <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            Teacher assignments will appear when a timetable is published for this program.
          </p>
        )}
      </div>
    </section>
  )
}
