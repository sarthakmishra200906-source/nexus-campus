import { timetableDays, weeklyTimetable } from '../data/mockStudentData.js'
import { workspaceStyles } from '../../../shared/theme.js'

export default function WeeklyTimetable({ schedule = weeklyTimetable, days = timetableDays }) {
  return (
    <section className={`overflow-hidden rounded-2xl ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-end justify-between gap-2 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold">Weekly timetable</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Weekly schedule · Monday to Saturday</p>
        </div>
        <span className={`text-xs font-medium ${workspaceStyles.textMuted}`}>Local preview</span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className={`${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
              <th scope="col" className={`sticky left-0 z-10 border px-4 py-3 font-semibold ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
                Time
              </th>
              {days.map((day) => (
                <th key={day} scope="col" className={`border px-4 py-3 font-semibold ${workspaceStyles.border}`}>
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.map((slot) => (
              <tr key={slot.time}>
                <th scope="row" className={`sticky left-0 z-10 whitespace-nowrap border px-4 py-3 font-medium ${workspaceStyles.surface} ${workspaceStyles.border}`}>
                  {slot.time}
                </th>
                {days.map((day) => {
                  const lesson = slot.lessons[day]
                  return (
                    <td key={day} className={`min-w-36 border p-2 align-top ${workspaceStyles.border}`}>
                      {lesson ? (
                        <div className={`min-h-20 rounded-lg p-3 ${workspaceStyles.subtleSurface}`}>
                          <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textAccent}`}>
                            {lesson.kind === 'lab' ? 'Lab' : 'Class'}
                          </p>
                          <p className="mt-1 font-semibold">{lesson.subject}</p>
                          <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>{lesson.teacher}</p>
                          <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>{lesson.room}</p>
                        </div>
                      ) : (
                        <span className={workspaceStyles.textMuted}>—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
            {schedule.length === 0 && (
              <tr>
                <td colSpan={days.length + 1} className={`border px-4 py-8 text-center ${workspaceStyles.border} ${workspaceStyles.textMuted}`}>
                  No classes are listed for your mapped program and section.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
