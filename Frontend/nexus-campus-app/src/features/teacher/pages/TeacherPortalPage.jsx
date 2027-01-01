import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import { workspaceStyles } from '../../../shared/theme.js'
import PortalLayout from '../../../shared/components/layout/PortalLayout.jsx'
import { getNextSevenDays } from '../../../shared/utils/dateUtils.js'
import StudentCalendar from '../../student/components/StudentCalendar.jsx'
import TeacherLeaveForm from '../components/TeacherLeaveForm.jsx'
import TeacherSyllabusProgress from '../components/TeacherSyllabusProgress.jsx'
import TeacherTimetable from '../components/TeacherTimetable.jsx'
import { getTimetablePrograms, toTeacherSchedule } from '../../timetable/data/timetableStore.js'
import { getTeacherLeaveRequests, submitTeacherLeaveRequest } from '../data/teacherLeaveRequests.js'
import {
  dateKey,
  formatTime,
  getExamDuties,
  teachingPrograms,
  teachingSchedule,
  weekdayIndex,
} from '../data/teacherPortalData.js'

const teacherNavigationItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'timetable', label: 'Class timetable' },
  { id: 'exams', label: 'Examination duties' },
  { id: 'syllabus', label: 'Syllabus progress' },
  { id: 'leave', label: 'Apply for leave' },
]

const viewTitles = {
  dashboard: 'Teacher dashboard',
  timetable: 'Class timetable',
  exams: 'Examination duties',
  syllabus: 'Syllabus progress',
  leave: 'Leave requests',
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2M8 16h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  )
}

function ClassCard({ lesson }) {
  return (
    <article className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`}>
          {lesson.course} · Section {lesson.section} · {lesson.year}
        </span>
        <p className="text-sm font-semibold">{formatTime(lesson.start)}–{formatTime(lesson.end)}</p>
      </div>
      <h3 className="mt-4 text-base font-semibold">{lesson.subject}</h3>
      <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
        {lesson.building} · Room {lesson.room}
      </p>
      <div className={`mt-4 border-t pt-3 text-sm ${workspaceStyles.border}`}>
        <p className={workspaceStyles.textMuted}>Batch coordinator</p>
        <p className={`mt-1 font-medium ${workspaceStyles.textBody}`}>
          {lesson.coordinator} · Cabin {lesson.coordinatorCabin}
        </p>
      </div>
    </article>
  )
}

function ExamDutyCard({ duty }) {
  return (
    <article className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold">{duty.subject}</h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${workspaceStyles.textAccent}`}>
          {duty.program} · Section {duty.sections}
        </span>
      </div>
      <p className={`mt-3 text-sm ${workspaceStyles.textBody}`}>{duty.time}</p>
      <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>{duty.building} · {duty.room}</p>
    </article>
  )
}

function TeacherDashboard({ selectedDate, today, classes, duties, upcomingSchedules, onOpenExams }) {
  const fullDate = selectedDate.toLocaleDateString('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-6">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
              {dateKey(selectedDate) === dateKey(today) ? 'Your schedule · today' : 'Your schedule · selected date'}
            </p>
            <h2 className="mt-2 text-xl font-semibold">Classes for {fullDate}</h2>
          </div>
          <span className={`text-sm ${workspaceStyles.textBody}`}>{classes.length} assigned {classes.length === 1 ? 'class' : 'classes'}</span>
        </div>
        {classes.length === 0 ? (
          <p className={`mt-5 rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            No classes are assigned to you on this date.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {classes.map((lesson) => <ClassCard key={lesson.id} lesson={lesson} />)}
          </div>
        )}
      </section>

      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <h2 className="text-xl font-semibold">Classes in the next 7 days</h2>
        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Your upcoming teaching schedule, grouped by day.</p>
        {upcomingSchedules.length === 0 ? (
          <p className={`mt-5 rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            No classes are assigned to you in the next 7 days.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {upcomingSchedules.map(({ date, classes }) => (
              <div key={dateKey(date)} className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
                <h3 className="font-semibold">
                  {date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h3>
                <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {classes.map((lesson) => <ClassCard key={lesson.id} lesson={lesson} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
              Examination invigilation
            </p>
            <h2 className="mt-2 text-xl font-semibold">Duties for {fullDate}</h2>
          </div>
          <button
            type="button"
            onClick={onOpenExams}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${workspaceStyles.secondaryButton}`}
          >
            View exam schedule
          </button>
        </div>
        {duties.length === 0 ? (
          <p className={`mt-4 text-sm ${workspaceStyles.textMuted}`}>No invigilation duty is assigned for this date.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {duties.map((duty) => <ExamDutyCard key={duty.id} duty={duty} />)}
          </div>
        )}
      </section>
    </div>
  )
}

function ExaminationDuties({ selectedDate, duties, today }) {
  const selectedKey = dateKey(selectedDate)
  const todayKey = dateKey(today)
  const selectedDuties = duties.filter((duty) => dateKey(duty.date) === selectedKey)
  const upcomingDuties = duties.filter((duty) => dateKey(duty.date) >= todayKey)

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <div>
          <h2 className="text-xl font-semibold">
            {selectedKey === todayKey ? 'Today’s invigilation' : 'Invigilation for selected date'}
          </h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
            {selectedDate.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="mt-5 space-y-3">
          {selectedDuties.length === 0 && (
            <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
              No invigilation duty is assigned for this date.
            </p>
          )}
          {selectedDuties.map((duty) => <ExamDutyCard key={duty.id} duty={duty} />)}
        </div>
      </section>
      <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
        <h2 className="text-xl font-semibold">Upcoming assigned duties</h2>
        <div className="mt-5 space-y-3">
          {upcomingDuties.length === 0 && (
            <p className={`text-sm ${workspaceStyles.textMuted}`}>There are no upcoming demo duties.</p>
          )}
          {upcomingDuties.map((duty) => (
            <article key={duty.id} className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
              <p className={`text-xs font-semibold ${workspaceStyles.textAccent}`}>
                {duty.date.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' })}
                {dateKey(duty.date) === todayKey ? ' · Today' : ''}
              </p>
              <h3 className="mt-2 font-semibold">{duty.subject}</h3>
              <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>
                {duty.program} · Section {duty.sections}
              </p>
              <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>{duty.time} · {duty.room}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function matchesStaff(name, email, user) {
  return (email && email.toLowerCase() === String(user.email || '').toLowerCase())
    || name.toLowerCase() === String(user.name || '').toLowerCase()
}

export default function TeacherPortalPage({
  isBatchCoordinator = false,
  onSwitchWorkspace,
  mode = 'light',
  onModeChange,
  scheduleData = null,
  timetableError = '',
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const instituteSlug = user.institute?.slug || ''
  const [today] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => today)
  const [activeView, setActiveView] = useState('dashboard')
  const [programId, setProgramId] = useState('btech-cse')
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [leaveRequests, setLeaveRequests] = useState([])
  const [error, setError] = useState('')
  const availablePrograms = scheduleData ? getTimetablePrograms(scheduleData.classes) : teachingPrograms
  const activeProgramId = availablePrograms.some((program) => program.id === programId)
    ? programId
    : availablePrograms[0]?.id || ''
  const teacherSchedule = scheduleData
    ? toTeacherSchedule(scheduleData.classes, user.name, user.email)
    : teachingSchedule
  const examDuties = scheduleData
    ? scheduleData.exams
      .filter((exam) => matchesStaff(exam.invigilatorName, exam.invigilatorEmail, user))
      .map((exam) => ({
        ...exam,
        date: new Date(`${exam.date}T12:00:00`),
        sections: exam.section,
        time: `${formatTime(exam.start)}–${formatTime(exam.end)}`,
      }))
    : getExamDuties(today)
  const selectedClasses = teacherSchedule.filter(
    (lesson) => lesson.day === weekdayIndex(selectedDate) && lesson.isAssigned,
  )
  const upcomingSchedules = getNextSevenDays(today)
    .map((date) => ({
      date,
      classes: teacherSchedule.filter(
        (lesson) => lesson.day === weekdayIndex(date) && lesson.isAssigned,
      ),
    }))
    .filter(({ classes }) => classes.length > 0)
  const selectedDuties = examDuties.filter((duty) => dateKey(duty.date) === dateKey(selectedDate))
  const teacherLeaveRequests = leaveRequests.filter((request) => request.teacherName === user.name)
  const monthLabel = selectedDate.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const navigationItems = teacherNavigationItems.filter(
    (item) => item.id !== 'leave' || !isBatchCoordinator,
  )
  const viewTitle = activeView === 'dashboard' ? `Welcome, ${user.name}` : viewTitles[activeView]

  useEffect(() => {
    function loadRequests() {
      try {
        setLeaveRequests(getTeacherLeaveRequests(instituteSlug))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadRequests()
    window.addEventListener('storage', loadRequests)
    return () => window.removeEventListener('storage', loadRequests)
  }, [instituteSlug])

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

  function handleLeaveSubmit(request) {
    const savedRequest = submitTeacherLeaveRequest(request, instituteSlug)
    setLeaveRequests((currentRequests) => [savedRequest, ...currentRequests])
  }

  return (
    <PortalLayout
      roleLabel={isBatchCoordinator ? 'Coordinator · teaching' : 'Teacher portal'}
      instituteName={user.institute?.name}
      userName={user.name}
      navigationItems={navigationItems}
      activeView={activeView}
      onNavigate={openView}
      onSignOut={handleSignOut}
      mode={mode}
      onModeChange={onModeChange}
      workspaceSwitch={isBatchCoordinator ? {
        label: 'Open coordinator portal',
        onClick: onSwitchWorkspace,
      } : undefined}
      transitionKey={`${activeView}:${activeProgramId}:${dateKey(selectedDate)}`}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
            {user.institute?.name || 'Campus'} · {isBatchCoordinator ? 'Batch coordinator' : 'Faculty'}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">{viewTitle}</h1>
          <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
            {selectedDate.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedDate(today)
              setIsCalendarOpen(false)
            }}
            className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${workspaceStyles.secondaryButton}`}
          >
            Today
          </button>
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
      </div>

      {(error || timetableError) && (
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-100">
          {error || timetableError}
        </p>
      )}
      {scheduleData && !teacherSchedule.some((lesson) => lesson.isAssigned) && activeView === 'dashboard' && (
        <p role="status" className={`mb-5 rounded-2xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>
          No classes are mapped to your account. Ask the institute administrator to verify your teacher email or name in the workbook.
        </p>
      )}
      {activeView === 'dashboard' && (
        <TeacherDashboard
          selectedDate={selectedDate}
          today={today}
          classes={selectedClasses}
          duties={selectedDuties}
          upcomingSchedules={upcomingSchedules}
          onOpenExams={() => openView('exams')}
        />
      )}
      {activeView === 'timetable' && (
        <TeacherTimetable
          selectedDate={selectedDate}
          programId={activeProgramId}
          onProgramChange={setProgramId}
          teacherName={user.name}
          programs={availablePrograms}
          schedule={teacherSchedule}
        />
      )}
      {activeView === 'exams' && (
        <ExaminationDuties
          selectedDate={selectedDate}
          duties={examDuties}
          today={today}
        />
      )}
      {activeView === 'syllabus' && (
        <TeacherSyllabusProgress
          teacherName={user.name}
          instituteSlug={instituteSlug}
          today={today}
        />
      )}
      {activeView === 'leave' && (
        <TeacherLeaveForm
          teacherName={user.name}
          requests={teacherLeaveRequests}
          onSubmit={handleLeaveSubmit}
        />
      )}
    </PortalLayout>
  )
}
