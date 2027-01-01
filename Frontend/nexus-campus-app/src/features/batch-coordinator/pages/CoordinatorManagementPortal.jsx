import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import { workspaceStyles } from '../../../shared/theme.js'
import PortalLayout from '../../../shared/components/layout/PortalLayout.jsx'
import StudentCalendar from '../../student/components/StudentCalendar.jsx'
import TeacherLeaveForm from '../../teacher/components/TeacherLeaveForm.jsx'
import TeacherTimetable from '../../teacher/components/TeacherTimetable.jsx'
import { syllabusAssignments } from '../../teacher/data/syllabusData.js'
import { getTimetablePrograms, toTeacherSchedule } from '../../timetable/data/timetableStore.js'
import {
  getCoordinatorLeaveRequests,
  getTeacherLeaveRequests,
  submitCoordinatorLeaveRequest,
  updateTeacherLeaveRequest,
} from '../../teacher/data/teacherLeaveRequests.js'
import { initializeSyllabusProgress, summarizeSyllabusAssignment } from '../../teacher/data/syllabusProgress.js'
import { dateKey, teachingSchedule, teachingPrograms, weekdayIndex } from '../../teacher/data/teacherPortalData.js'
import CoordinatorSyllabusOverview from '../components/CoordinatorSyllabusOverview.jsx'
import CoordinatorTeacherDirectory from '../components/CoordinatorTeacherDirectory.jsx'
import ExtraClassPlanner from '../components/ExtraClassPlanner.jsx'

const navigationItems = [
  { id: 'dashboard', label: 'Coordinator dashboard' },
  { id: 'timetable', label: 'Class timetable' },
  { id: 'teachers', label: 'Teacher details' },
  { id: 'syllabus', label: 'Syllabus progress' },
  { id: 'extra-classes', label: 'Extra-class planning' },
  { id: 'teacher-leaves', label: 'Teacher leave requests' },
  { id: 'my-leave', label: 'Apply for my leave' },
]

const viewTitles = {
  dashboard: 'Batch coordinator',
  timetable: 'Class timetable',
  teachers: 'Teacher details',
  syllabus: 'Syllabus progress',
  'extra-classes': 'Extra-class planning',
  'teacher-leaves': 'Teacher leave requests',
  'my-leave': 'Apply for my leave',
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2M8 16h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  )
}

function TeacherLeaveCard({ request, onUpdate }) {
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
    <article className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>
            {request.leaveType}{request.halfDayPeriod ? ` · ${request.halfDayPeriod}` : ''}
          </p>
          <h3 className="mt-2 text-lg font-semibold">{request.teacherName}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          request.status === 'Pending'
            ? 'bg-amber-100 text-amber-900'
            : `${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`
        }`}>
          {request.status}
        </span>
      </div>
      <p className={`mt-4 text-sm ${workspaceStyles.textBody}`}>
        {formatLeaveDate(request.startDate)}–{formatLeaveDate(request.endDate)}
      </p>
      <p className={`mt-3 text-sm leading-6 ${workspaceStyles.textMuted}`}>{request.reason}</p>
      {request.status === 'Pending' ? (
        <div className="mt-4">
          <label className="block text-sm font-medium">
            Message to teacher (required)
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
        <p className={`mt-4 rounded-xl p-3 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>
          Coordinator message: {request.responseMessage || 'No response message saved.'}
        </p>
      )}
    </article>
  )
}

function SummaryCard({ label, value, detail }) {
  return (
    <article className={`rounded-xl p-4 ${workspaceStyles.subtleSurface}`}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {detail && <p className={`mt-1 text-xs ${workspaceStyles.textMuted}`}>{detail}</p>}
    </article>
  )
}

function formatLeaveDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getManagedClasses(scheduleData, user) {
  if (!scheduleData) return teachingSchedule
  const normalizedEmail = String(user.email || '').toLowerCase()
  const normalizedName = String(user.name || '').toLowerCase()
  return scheduleData.classes.filter((lesson) => (
    lesson.coordinatorEmail
      ? lesson.coordinatorEmail === normalizedEmail
      : lesson.coordinatorName.toLowerCase() === normalizedName
  ))
}

export default function CoordinatorManagementPortal({
  onSwitchToTeaching,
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
  const [programId, setProgramId] = useState(teachingPrograms[0].id)
  const [activeView, setActiveView] = useState('dashboard')
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [teacherLeaveRequests, setTeacherLeaveRequests] = useState([])
  const [coordinatorLeaveRequests, setCoordinatorLeaveRequests] = useState([])
  const [syllabusProgress, setSyllabusProgress] = useState({})
  const [error, setError] = useState('')
  const pendingTeacherLeaves = teacherLeaveRequests.filter((request) => request.status === 'Pending').length
  const pendingCoordinatorLeaves = coordinatorLeaveRequests.filter((request) => request.status === 'Pending').length
  const managedClasses = getManagedClasses(scheduleData, user)
  const programs = scheduleData
    ? getTimetablePrograms(managedClasses)
    : teachingPrograms
  const activeProgramId = programs.some((program) => program.id === programId)
    ? programId
    : programs[0]?.id || ''
  const coordinatorProgram = programs.find((item) => item.id === activeProgramId) || programs[0]
  const timetableSchedule = scheduleData
    ? toTeacherSchedule(scheduleData.classes, user.name, user.email)
    : teachingSchedule
  const managedAssignments = syllabusAssignments.filter((item) => item.programId === activeProgramId)
  const managedSummaries = managedAssignments.map((assignment) => (
    summarizeSyllabusAssignment(assignment, syllabusProgress, today)
  ))
  const averageProgress = managedSummaries.length
    ? Math.round(managedSummaries.reduce((total, item) => total + item.completionPercent, 0) / managedSummaries.length)
    : 0
  const selectedDayClasses = managedClasses.filter(
    (item) => item.programId === activeProgramId && item.day === weekdayIndex(selectedDate),
  )
  const monthLabel = selectedDate.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const coordinatorOwnRequests = coordinatorLeaveRequests.filter((request) => request.teacherName === user.name)
  const pageTitle = activeView === 'dashboard' ? `Welcome, ${user.name}` : viewTitles[activeView]
  const managedNavigationItems = navigationItems.map((item) => ({
    ...item,
    count: item.id === 'teacher-leaves'
      ? pendingTeacherLeaves
      : item.id === 'my-leave' ? pendingCoordinatorLeaves : undefined,
  }))

  useEffect(() => {
    function loadDemoData() {
      try {
        setTeacherLeaveRequests(getTeacherLeaveRequests(instituteSlug))
        setCoordinatorLeaveRequests(getCoordinatorLeaveRequests(instituteSlug))
        setSyllabusProgress(initializeSyllabusProgress(instituteSlug, syllabusAssignments, today))
        setError('')
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadDemoData()
    window.addEventListener('storage', loadDemoData)
    return () => window.removeEventListener('storage', loadDemoData)
  }, [instituteSlug, today])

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

  function handleTeacherLeaveResponse(requestId, status, message) {
    const updatedRequests = updateTeacherLeaveRequest(requestId, status, message, instituteSlug)
    setTeacherLeaveRequests(updatedRequests)
  }

  function handleOwnLeaveSubmit(request) {
    const savedRequest = submitCoordinatorLeaveRequest({
      ...request,
      requesterRole: 'batch_coordinator',
    }, instituteSlug)
    setCoordinatorLeaveRequests((currentRequests) => [savedRequest, ...currentRequests])
  }

  return (
    <PortalLayout
      roleLabel="Batch coordinator"
      instituteName={user.institute?.name}
      userName={user.name}
      navigationItems={managedNavigationItems}
      activeView={activeView}
      onNavigate={openView}
      onSignOut={handleSignOut}
      mode={mode}
      onModeChange={onModeChange}
      workspaceSwitch={{ label: 'Open my teaching portal', onClick: onSwitchToTeaching }}
      transitionKey={`${activeView}:${activeProgramId}:${dateKey(selectedDate)}`}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>
            {user.institute?.name || 'Campus'} · {coordinatorProgram?.label || 'Assigned batch'}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">{pageTitle}</h1>
          <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
            {selectedDate.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-medium">
            Managed program
            <select
              value={activeProgramId}
              onChange={(event) => setProgramId(event.target.value)}
              className="mt-1 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground"
            >
              {programs.map((program) => (
                <option key={program.id} value={program.id}>{program.label}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setSelectedDate(today)
              setIsCalendarOpen(false)
            }}
            className={`mt-5 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${workspaceStyles.secondaryButton}`}
          >
            Today
          </button>
          <div className="relative mt-5">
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
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error || timetableError}
        </p>
      )}
      {scheduleData && managedClasses.length === 0 && (
        <p role="status" className={`mb-5 rounded-2xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>
          No imported timetable rows are assigned to your account. Ask the institute administrator to verify your coordinator email or name in the workbook.
        </p>
      )}

      {activeView === 'dashboard' && (
        <div className="space-y-6">
          <section className={`rounded-2xl p-5 sm:p-6 ${workspaceStyles.surface}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide ${workspaceStyles.textMuted}`}>
                  {dateKey(selectedDate) === dateKey(today) ? 'Managed batch · today' : 'Managed batch · selected date'}
                </p>
                <h2 className="mt-2 text-xl font-semibold">{coordinatorProgram?.label || 'Assigned'} classes</h2>
              </div>
              <span className={`text-sm ${workspaceStyles.textBody}`}>{selectedDayClasses.length} scheduled classes</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {selectedDayClasses.length === 0 && (
                <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
                  No classes are scheduled for this day.
                </p>
              )}
              {selectedDayClasses.map((lesson) => (
                <article key={lesson.id} className={`rounded-xl border p-4 ${workspaceStyles.border} ${workspaceStyles.subtleSurface}`}>
                  <p className={`text-xs font-semibold ${workspaceStyles.textAccent}`}>Section {lesson.section} · {lesson.year}</p>
                  <h3 className="mt-2 font-semibold">{lesson.subject}</h3>
                  <p className={`mt-2 text-sm ${workspaceStyles.textBody}`}>
                    {formatTime(lesson.start)}–{formatTime(lesson.end)}
                  </p>
                  <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>{lesson.building} · Room {lesson.room}</p>
                  <p className={`mt-2 text-xs ${workspaceStyles.textMuted}`}>
                    Teacher: {lesson.teacherName || (lesson.isAssigned ? user.name : lesson.instructor)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label="Average syllabus completed" value={`${averageProgress}%`} detail="Across this program’s demo subjects" />
            <SummaryCard label="Progress updates due" value={String(managedSummaries.filter((item) => item.status === 'Progress update due').length)} detail="Teachers will submit a reason" />
            <SummaryCard label="Teacher leave requests" value={String(pendingTeacherLeaves)} detail="Waiting for your decision" />
            <SummaryCard label="My leave requests" value={String(pendingCoordinatorLeaves)} detail="Waiting for institute admin" />
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => openView('syllabus')} className={`rounded-xl p-4 text-left text-sm font-semibold ${workspaceStyles.secondaryButton}`}>
              Review syllabus progress
            </button>
            <button type="button" onClick={() => openView('extra-classes')} className={`rounded-xl p-4 text-left text-sm font-semibold ${workspaceStyles.secondaryButton}`}>
              Plan an extra class
            </button>
          </div>
          <p className={`rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textMuted}`}>
            Timetable and roster data is imported for this institute in the browser demo. Syllabus and extra-class rules remain sample data until backend integration.
          </p>
        </div>
      )}

      {activeView === 'timetable' && (
        <TeacherTimetable
          selectedDate={selectedDate}
          programId={activeProgramId}
          onProgramChange={setProgramId}
          teacherName={user.name}
          programs={programs}
          schedule={timetableSchedule}
        />
      )}
      {activeView === 'teachers' && (
        <CoordinatorTeacherDirectory
          programId={activeProgramId}
          coordinatorName={user.name}
          classes={scheduleData ? managedClasses : undefined}
        />
      )}
      {activeView === 'syllabus' && (
        <CoordinatorSyllabusOverview
          instituteSlug={instituteSlug}
          programId={activeProgramId}
          coordinatorName={user.name}
          today={today}
        />
      )}
      {activeView === 'extra-classes' && (
        <ExtraClassPlanner
          programId={activeProgramId}
          instituteSlug={instituteSlug}
          teacherName={user.name}
          today={today}
        />
      )}
      {activeView === 'teacher-leaves' && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Teacher leave inbox</h2>
            <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
              Approve or decline each request with a message to the teacher.
            </p>
          </div>
          {teacherLeaveRequests.length === 0 && (
            <p className={`rounded-2xl p-6 text-sm ${workspaceStyles.surface} ${workspaceStyles.textMuted}`}>
              No teacher leave requests have been submitted.
            </p>
          )}
          {teacherLeaveRequests.map((request) => (
            <TeacherLeaveCard key={request.id} request={request} onUpdate={handleTeacherLeaveResponse} />
          ))}
        </section>
      )}
      {activeView === 'my-leave' && (
        <TeacherLeaveForm
          teacherName={user.name}
          requests={coordinatorOwnRequests}
          onSubmit={handleOwnLeaveSubmit}
          recipientLabel="institute administrator"
        />
      )}
    </PortalLayout>
  )
}

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`
}
