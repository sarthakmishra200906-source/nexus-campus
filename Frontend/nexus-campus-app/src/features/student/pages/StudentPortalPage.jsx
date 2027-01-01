import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import { workspaceStyles } from '../../../shared/theme.js'
import PortalLayout from '../../../shared/components/layout/PortalLayout.jsx'
import { getNextSevenDays } from '../../../shared/utils/dateUtils.js'
import StudentCalendar from '../components/StudentCalendar.jsx'
import WeeklyTimetable from '../components/WeeklyTimetable.jsx'
import { dateKey, formatTime, weekdayIndex } from '../../teacher/data/teacherPortalData.js'
import { buildWeeklyGrid, getStudentTimetableProfile } from '../../timetable/data/timetableStore.js'
import {
  mockBatchCoordinator,
  mockExams,
  mockTeachers,
  mockTodaySchedule,
  timetableDays,
  weeklyTimetable,
} from '../data/mockStudentData.js'

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'timetable', label: 'Timetable' },
  { id: 'exams', label: 'Exam timetable' },
  { id: 'teachers', label: 'Teacher details' },
]

const viewTitles = {
  dashboard: 'Student dashboard',
  timetable: 'Timetable',
  exams: 'Exam timetable',
  teachers: 'Teacher details',
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2M8 16h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  )
}

function ScheduleCard({ item, onTeacherClick }) {
  const isLab = item.kind === 'lab'

  return (
    <article className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`}>
          {isLab ? 'Lab' : 'Class'}
        </span>
        <p className="text-sm font-semibold">{item.start}–{item.end}</p>
      </div>
      <h3 className="mt-4 text-base font-semibold">{item.subject}</h3>
      {item.teacher && (
        <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
          Teacher:{' '}
          <button
            type="button"
            onClick={onTeacherClick}
            className={`font-medium underline underline-offset-2 ${workspaceStyles.textAccent}`}
          >
            {item.teacher}
          </button>
        </p>
      )}
      {item.labAssistant && (
        <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>Lab assistant: {item.labAssistant}</p>
      )}
      <div className={`mt-4 border-t pt-3 text-sm ${workspaceStyles.border}`}>
        <p className={workspaceStyles.textBody}>{item.building}</p>
        <p className={`mt-1 ${workspaceStyles.textMuted}`}>Room {item.room}</p>
      </div>
    </article>
  )
}

function StudentDashboard({
  user,
  onOpenTeachers,
  selectedDate,
  today,
  schedule,
  upcomingSchedules,
  coordinator,
}) {
  const fullDate = selectedDate.toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-6">
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
                {dateKey(selectedDate) === dateKey(today) ? 'Today’s schedule' : 'Schedule for selected date'}
              </p>
              <h2 className="mt-2 text-xl font-semibold">Your classes</h2>
            </div>
            <p className={`text-sm ${workspaceStyles.textBody}`}>{fullDate}</p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {schedule.length === 0 && (
              <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
                No classes are scheduled for this date.
              </p>
            )}
            {schedule.map((item) => (
              <ScheduleCard key={item.id} item={item} onTeacherClick={onOpenTeachers} />
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className={`rounded-2xl p-5 ${workspaceStyles.surface}`}>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>Student details</p>
            <h2 className="mt-3 text-lg font-semibold">{user.name}</h2>
          </section>

          <section className={`rounded-2xl p-5 ${workspaceStyles.surface}`}>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>Batch coordinator</p>
            <h2 className="mt-3 text-lg font-semibold">{coordinator.name || mockBatchCoordinator.name}</h2>
            <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>Cabin {coordinator.cabin || mockBatchCoordinator.cabin}</p>
          </section>

          <button
            type="button"
            onClick={onOpenTeachers}
            className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${workspaceStyles.secondaryButton}`}
          >
            View teacher details
          </button>
        </aside>
      </div>

      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <h2 className="text-xl font-semibold">Classes in the next 7 days</h2>
        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Your upcoming classes, grouped by day.</p>
        {upcomingSchedules.length === 0 ? (
          <p className={`mt-5 rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            No classes are scheduled in the next 7 days.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {upcomingSchedules.map(({ date, classes }) => (
              <div key={dateKey(date)} className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
                <h3 className="font-semibold">
                  {date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {classes.map((item) => (
                    <ScheduleCard key={item.id} item={item} onTeacherClick={onOpenTeachers} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ExamTimetable({ exams }) {
  function formatExamDate(value) {
    const date = value instanceof Date
      ? value
      : /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T12:00:00`)
        : null
    return date && !Number.isNaN(date.getTime())
      ? date.toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })
      : value
  }

  return (
    <section className={`overflow-hidden rounded-2xl ${workspaceStyles.surface}`}>
      <div className="p-5 sm:p-6">
        <h2 className="text-xl font-semibold">Upcoming examinations</h2>
        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Examinations assigned to your program and section</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className={workspaceStyles.subtleSurface}>
              {['Subject', 'Date', 'Time', 'Room'].map((heading) => (
                <th key={heading} scope="col" className={`border px-4 py-3 font-semibold ${workspaceStyles.border}`}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam.id || exam.subject}>
                <th scope="row" className={`border px-4 py-4 font-medium ${workspaceStyles.border}`}>{exam.subject}</th>
                <td className={`border px-4 py-4 ${workspaceStyles.border}`}>{formatExamDate(exam.date)}</td>
                <td className={`border px-4 py-4 ${workspaceStyles.border}`}>
                  {exam.time || `${formatTime(exam.start)}–${formatTime(exam.end)}`}
                </td>
                <td className={`border px-4 py-4 ${workspaceStyles.border}`}>{exam.room}</td>
              </tr>
            ))}
            {exams.length === 0 && (
              <tr><td colSpan="4" className={`border px-4 py-6 text-center ${workspaceStyles.border} ${workspaceStyles.textMuted}`}>No exams are assigned to your section.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function TeacherDetails({ teachers, isImported }) {
  return (
    <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
      <div>
        <h2 className="text-xl font-semibold">Your teachers</h2>
        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
          {isImported ? 'Faculty assigned to your program and section' : 'Sample faculty contacts and cabin locations'}
        </p>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {teachers.map((teacher) => (
          <article key={teacher.name} className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
            <h3 className="font-semibold">{teacher.name}</h3>
            <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>{teacher.subject}</p>
            <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Cabin {teacher.cabin}</p>
          </article>
        ))}
        {teachers.length === 0 && (
          <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            Teacher details will appear when your institute publishes its timetable.
          </p>
        )}
      </div>
    </section>
  )
}

function getFixtureDaySchedule(date, today) {
  if (dateKey(date) === dateKey(today)) return mockTodaySchedule
  const weekday = date.toLocaleDateString('en', { weekday: 'long' })
  return weeklyTimetable.flatMap((slot, index) => {
    const lesson = slot.lessons[weekday]
    if (!lesson) return []
    const [start, end] = slot.time.split('–')
    const teacher = mockTeachers.find((item) => item.name === lesson.teacher)
    return [{
      id: `fixture-${weekday}-${index}`,
      kind: lesson.kind || 'class',
      subject: lesson.subject,
      start: formatTime(start),
      end: formatTime(end),
      teacher: lesson.teacher,
      labAssistant: '',
      building: 'Campus',
      room: lesson.room,
      teacherCabin: teacher?.cabin || '',
    }]
  })
}

function getStudentDaySchedule(studentClasses, date, today, isImported) {
  if (!isImported) return getFixtureDaySchedule(date, today)
  return studentClasses
    .filter((lesson) => lesson.day === weekdayIndex(date))
    .map((lesson) => ({
      ...lesson,
      start: formatTime(lesson.start),
      end: formatTime(lesson.end),
      teacher: lesson.teacherName,
      building: lesson.building,
      room: lesson.room,
    }))
}

function sameProfileGroup(lesson, profile) {
  return profile
    && lesson.programId === profile.programId
    && lesson.section.toLowerCase() === profile.section.toLowerCase()
    && (!profile.year || lesson.year.toLowerCase() === profile.year.toLowerCase())
}

export default function StudentPortalPage({
  mode = 'light',
  onModeChange,
  scheduleData = null,
  timetableError = '',
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [activeView, setActiveView] = useState('dashboard')
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(() => today)
  const [error, setError] = useState('')
  const studentProfile = scheduleData ? getStudentTimetableProfile(scheduleData, user) : null
  const studentClasses = scheduleData
    ? scheduleData.classes.filter((lesson) => sameProfileGroup(lesson, studentProfile))
    : []
  const daySchedule = getStudentDaySchedule(studentClasses, selectedDate, today, Boolean(scheduleData))
  const upcomingSchedules = getNextSevenDays(today)
    .map((date) => ({
      date,
      classes: getStudentDaySchedule(studentClasses, date, today, Boolean(scheduleData)),
    }))
    .filter(({ classes }) => classes.length > 0)
  const exams = scheduleData
    ? scheduleData.exams.filter((exam) => sameProfileGroup(exam, studentProfile))
    : mockExams
  const teachers = scheduleData
    ? [...new Map(studentClasses.map((lesson) => [lesson.teacherName, {
      name: lesson.teacherName,
      subject: lesson.subject,
      cabin: lesson.teacherCabin || 'Not provided',
    }])).values()]
    : mockTeachers
  const coordinator = scheduleData
    ? {
      name: studentClasses.find((lesson) => lesson.coordinatorName)?.coordinatorName,
      cabin: studentClasses.find((lesson) => lesson.coordinatorCabin)?.coordinatorCabin,
    }
    : mockBatchCoordinator
  const weeklyGrid = scheduleData ? buildWeeklyGrid(studentClasses) : undefined

  async function handleSignOut() {
    setError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (signOutError) {
      setError(signOutError.message)
    }
  }

  function openView(view) {
    setActiveView(view)
    setIsCalendarOpen(false)
  }

  const monthLabel = selectedDate.toLocaleDateString('en', { month: 'long', year: 'numeric' })

  return (
    <PortalLayout
      roleLabel="Student portal"
      instituteName={user.institute?.name}
      userName={user.name}
      navigationItems={navigationItems}
      activeView={activeView}
      onNavigate={openView}
      onSignOut={handleSignOut}
      mode={mode}
      onModeChange={onModeChange}
      transitionKey={`${activeView}:${dateKey(selectedDate)}`}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
            {user.institute?.name || 'Campus'} · {studentProfile ? `${studentProfile.program} · Section ${studentProfile.section}` : 'Student workspace'}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
            {activeView === 'dashboard' ? `Welcome, ${user.name}` : viewTitles[activeView]}
          </h1>
          <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
            {selectedDate.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="relative">
          <button
            type="button"
            aria-expanded={isCalendarOpen}
            onClick={() => setIsCalendarOpen((isOpen) => !isOpen)}
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${workspaceStyles.secondaryButton}`}
          >
            <CalendarIcon />
            {monthLabel}
          </button>
          {isCalendarOpen && (
            <StudentCalendar
              selectedDate={selectedDate}
              today={today}
              onSelectDate={setSelectedDate}
              onClose={() => setIsCalendarOpen(false)}
            />
          )}
        </div>
      </div>

      {(error || timetableError) && (
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-100">
          {error || timetableError}
        </p>
      )}
      {scheduleData && !studentProfile && activeView === 'dashboard' && (
        <p role="status" className={`mb-5 rounded-2xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>
          Your sign-in email is not mapped in this institute’s Students sheet. Ask the institute administrator to add your program and section.
        </p>
      )}

      {activeView === 'dashboard' && (
        <StudentDashboard
          user={user}
          today={today}
          selectedDate={selectedDate}
          schedule={daySchedule}
          upcomingSchedules={upcomingSchedules}
          coordinator={coordinator}
          onOpenTeachers={() => openView('teachers')}
        />
      )}
      {activeView === 'timetable' && (
        <WeeklyTimetable
          schedule={weeklyGrid}
          days={scheduleData ? timetableDays : undefined}
        />
      )}
      {activeView === 'exams' && <ExamTimetable exams={exams} />}
      {activeView === 'teachers' && <TeacherDetails teachers={teachers} isImported={Boolean(scheduleData)} />}
    </PortalLayout>
  )
}
