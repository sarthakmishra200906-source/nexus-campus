import { useMemo } from 'react'
import { workspaceStyles } from '../../../shared/theme.js'
import {
  formatTime,
  mondayOfWeek,
  teachingPrograms,
  teachingSchedule,
} from '../data/teacherPortalData.js'

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function addDays(date, offset) {
  const result = new Date(date)
  result.setDate(result.getDate() + offset)
  return result
}

export default function TeacherTimetable({
  selectedDate,
  programId,
  onProgramChange,
  teacherName = '',
  programs = teachingPrograms,
  schedule = teachingSchedule,
}) {
  const program = programs.find((item) => item.id === programId) || programs[0]
  const weekStart = mondayOfWeek(selectedDate)
  const timeSlots = useMemo(
    () => [...new Set(
      schedule
        .filter((item) => item.programId === program?.id)
        .map((item) => item.start),
    )].sort(),
    [program?.id, schedule],
  )

  return (
    <section className={`overflow-hidden rounded-2xl ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold">Class timetable · all sections</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            Weekly schedule · your assigned classes are highlighted
          </p>
        </div>
        <label className="min-w-48 text-sm font-medium">
          Program
          <select
            value={program?.id || ''}
            onChange={(event) => onProgramChange(event.target.value)}
            className={workspaceStyles.input}
          >
            {programs.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[1050px] border-collapse text-left text-sm">
          <thead>
            <tr className={`${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
              <th
                scope="col"
                className={`sticky left-0 z-10 border px-4 py-3 font-semibold ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}
              >
                Time
              </th>
              {weekdays.map((day, index) => (
                <th key={day} scope="col" className={`min-w-40 border px-4 py-3 font-semibold ${workspaceStyles.border}`}>
                  {day}
                  <span className={`mt-1 block text-xs font-normal ${workspaceStyles.textMuted}`}>
                    {addDays(weekStart, index).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((time) => (
              <tr key={time}>
                <th
                  scope="row"
                  className={`sticky left-0 z-10 whitespace-nowrap border px-4 py-3 font-medium ${workspaceStyles.surface} ${workspaceStyles.border}`}
                >
                  {formatTime(time)}
                </th>
                {weekdays.map((_day, dayIndex) => {
                  const lessons = schedule.filter(
                    (item) => item.programId === program?.id
                      && item.day === dayIndex + 1
                      && item.start === time,
                  )

                  return (
                    <td key={dayIndex} className={`border p-2 align-top ${workspaceStyles.border}`}>
                      <div className="space-y-2">
                        {lessons.length === 0 && <span className={workspaceStyles.textMuted}>—</span>}
                        {lessons.map((lesson) => (
                          <article
                            key={lesson.id}
                            className={`rounded-lg border p-3 ${
                              lesson.isAssigned
                                ? `border-primary bg-primary/10 ${workspaceStyles.textAccent}`
                                : `${workspaceStyles.border} ${workspaceStyles.subtleSurface}`
                            }`}
                          >
                            <p className="text-xs font-bold">Section {lesson.section} · {lesson.year}</p>
                            <p className={`mt-1 font-semibold ${lesson.isAssigned ? '' : 'text-foreground'}`}>
                              {lesson.subject}
                            </p>
                            <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>
                              {formatTime(lesson.start)}–{formatTime(lesson.end)}
                            </p>
                            <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>
                              {lesson.isAssigned && teacherName ? teacherName : lesson.instructor} · {lesson.building}, {lesson.room}
                            </p>
                          </article>
                        ))}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`px-5 py-3 text-xs ${workspaceStyles.textMuted}`}>
        {program
          ? `Sections in this program: ${program.sections.join(', ')} · ${schedule === teachingSchedule ? 'sample data' : 'institute timetable'}`
          : 'No institute timetable has been published yet.'}
      </p>
    </section>
  )
}
