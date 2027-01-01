const storagePrefix = 'nexus-campus.demo.timetable'
const scheduleEventName = 'nexus-campus:timetable-updated'
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const maxUploadBytes = 5 * 1024 * 1024
const maxRowsPerSheet = 5000

const classHeaders = [
  'program',
  'section',
  'year',
  'day',
  'start_time',
  'end_time',
  'subject',
  'teacher_name',
  'teacher_email',
  'teacher_cabin',
  'building',
  'room',
  'class_type',
  'lab_assistant',
  'batch_coordinator_name',
  'batch_coordinator_email',
  'coordinator_cabin',
]

const examHeaders = [
  'program',
  'section',
  'year',
  'exam_date',
  'start_time',
  'end_time',
  'subject',
  'invigilator_name',
  'invigilator_email',
  'building',
  'room',
]

const studentHeaders = ['student_email', 'program', 'section', 'year']

function storageKey(instituteSlug) {
  return `${storagePrefix}.${encodeURIComponent(instituteSlug || 'unassigned')}`
}

function normalizeHeader(value) {
  return String(value).trim().toLowerCase().replace(/[\s-]+/g, '_')
}

function cleanText(value, label, rowNumber, errors, required = false) {
  const text = String(value ?? '').trim()
  if (required && !text) errors.push(`Row ${rowNumber}: ${label} is required.`)
  if (text.length > 160) errors.push(`Row ${rowNumber}: ${label} must be 160 characters or fewer.`)
  return text
}

function normalizeEmail(value, label, rowNumber, errors) {
  const email = cleanText(value, label, rowNumber, errors).toLowerCase()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push(`Row ${rowNumber}: ${label} must be a valid email address.`)
  }
  return email
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function normalizeDay(value, rowNumber, errors) {
  const day = String(value ?? '').trim().toLowerCase()
  const dayIndex = days.findIndex((candidate) => candidate.toLowerCase() === day)
  if (dayIndex === -1) {
    errors.push(`Row ${rowNumber}: day must be Monday through Saturday.`)
    return ''
  }
  return dayIndex + 1
}

function normalizeTime(value, label, rowNumber, errors) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`
  }
  if (typeof value === 'number' && value >= 0 && value < 1) {
    const minutes = Math.round(value * 24 * 60)
    return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  }

  const match = String(value ?? '').trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i)
  if (!match) {
    errors.push(`Row ${rowNumber}: ${label} must use HH:MM or h:MM AM/PM format.`)
    return ''
  }

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const meridiem = match[3]?.toUpperCase()
  if (minutes > 59 || hours > (meridiem ? 12 : 23) || (meridiem && hours === 0)) {
    errors.push(`Row ${rowNumber}: ${label} is not a valid time.`)
    return ''
  }
  if (meridiem) hours = (hours % 12) + (meridiem === 'PM' ? 12 : 0)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function normalizeDate(value, rowNumber, errors, spreadsheet) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
  }
  if (typeof value === 'number' && value > 0) {
    const parts = spreadsheet.SSF.parse_date_code(value)
    if (parts) {
      return `${parts.y}-${String(parts.m).padStart(2, '0')}-${String(parts.d).padStart(2, '0')}`
    }
  }

  const text = String(value ?? '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(`${text}T12:00:00`))) return text
  errors.push(`Row ${rowNumber}: exam_date must be an Excel date or YYYY-MM-DD.`)
  return ''
}

function readRows(workbook, sheetName, errors, spreadsheet) {
  const worksheetName = workbook.SheetNames.find((name) => name.toLowerCase() === sheetName.toLowerCase())
  if (!worksheetName) return []
  const rows = spreadsheet.utils.sheet_to_json(workbook.Sheets[worksheetName], { defval: '', raw: true })
  if (rows.length > maxRowsPerSheet) {
    errors.push(`${sheetName}: maximum ${maxRowsPerSheet} data rows allowed.`)
    return []
  }
  return rows.map((row) => Object.fromEntries(
    Object.entries(row).map(([key, value]) => [normalizeHeader(key), value]),
  ))
}

function hasOverlap(firstStart, firstEnd, secondStart, secondEnd) {
  return firstStart < secondEnd && secondStart < firstEnd
}

function validateClassConflicts(classes, errors) {
  for (let index = 0; index < classes.length; index += 1) {
    const current = classes[index]
    for (let otherIndex = index + 1; otherIndex < classes.length; otherIndex += 1) {
      const other = classes[otherIndex]
      if (current.day !== other.day || !hasOverlap(current.start, current.end, other.start, other.end)) continue

      const sameTeacher = current.teacherEmail && other.teacherEmail
        ? current.teacherEmail === other.teacherEmail
        : current.teacherName.toLowerCase() === other.teacherName.toLowerCase()
      if (sameTeacher) errors.push(`Class rows ${index + 2} and ${otherIndex + 2}: ${current.teacherName} has overlapping classes.`)

      const sameRoom = current.building.toLowerCase() === other.building.toLowerCase()
        && current.room.toLowerCase() === other.room.toLowerCase()
      if (sameRoom) errors.push(`Class rows ${index + 2} and ${otherIndex + 2}: ${current.building}, room ${current.room} is double-booked.`)

      const sameGroup = current.programId === other.programId
        && current.section.toLowerCase() === other.section.toLowerCase()
        && current.year.toLowerCase() === other.year.toLowerCase()
      if (sameGroup) errors.push(`Class rows ${index + 2} and ${otherIndex + 2}: ${current.program} section ${current.section} has overlapping classes.`)
    }
  }
}

function normalizeClasses(rows, errors) {
  return rows.map((row, index) => {
    const rowNumber = index + 2
    const program = cleanText(row.program, 'program', rowNumber, errors, true)
    const start = normalizeTime(row.start_time, 'start_time', rowNumber, errors)
    const end = normalizeTime(row.end_time, 'end_time', rowNumber, errors)
    if (start && end && start >= end) errors.push(`Row ${rowNumber}: end_time must be after start_time.`)
    const classType = cleanText(row.class_type || 'class', 'class_type', rowNumber, errors).toLowerCase()
    if (classType && !['class', 'lab'].includes(classType)) errors.push(`Row ${rowNumber}: class_type must be Class or Lab.`)

    return {
      id: `class-${index + 1}`,
      program,
      programId: slugify(program),
      section: cleanText(row.section, 'section', rowNumber, errors, true),
      year: cleanText(row.year, 'year', rowNumber, errors, true),
      day: normalizeDay(row.day, rowNumber, errors),
      start,
      end,
      subject: cleanText(row.subject, 'subject', rowNumber, errors, true),
      teacherName: cleanText(row.teacher_name, 'teacher_name', rowNumber, errors, true),
      teacherEmail: normalizeEmail(row.teacher_email, 'teacher_email', rowNumber, errors),
      teacherCabin: cleanText(row.teacher_cabin, 'teacher_cabin', rowNumber, errors),
      building: cleanText(row.building, 'building', rowNumber, errors, true),
      room: cleanText(row.room, 'room', rowNumber, errors, true),
      kind: classType === 'lab' ? 'lab' : 'class',
      labAssistant: cleanText(row.lab_assistant, 'lab_assistant', rowNumber, errors),
      coordinatorName: cleanText(row.batch_coordinator_name, 'batch_coordinator_name', rowNumber, errors, true),
      coordinatorEmail: normalizeEmail(row.batch_coordinator_email, 'batch_coordinator_email', rowNumber, errors),
      coordinatorCabin: cleanText(row.coordinator_cabin, 'coordinator_cabin', rowNumber, errors),
    }
  })
}

function normalizeExams(rows, errors, spreadsheet) {
  return rows.map((row, index) => {
    const rowNumber = index + 2
    const program = cleanText(row.program, 'program', rowNumber, errors, true)
    const start = normalizeTime(row.start_time, 'start_time', rowNumber, errors)
    const end = normalizeTime(row.end_time, 'end_time', rowNumber, errors)
    if (start && end && start >= end) errors.push(`Row ${rowNumber}: end_time must be after start_time.`)

    return {
      id: `exam-${index + 1}`,
      program,
      programId: slugify(program),
      section: cleanText(row.section, 'section', rowNumber, errors, true),
      year: cleanText(row.year, 'year', rowNumber, errors, true),
      date: normalizeDate(row.exam_date, rowNumber, errors, spreadsheet),
      start,
      end,
      subject: cleanText(row.subject, 'subject', rowNumber, errors, true),
      invigilatorName: cleanText(row.invigilator_name, 'invigilator_name', rowNumber, errors, true),
      invigilatorEmail: normalizeEmail(row.invigilator_email, 'invigilator_email', rowNumber, errors),
      building: cleanText(row.building, 'building', rowNumber, errors, true),
      room: cleanText(row.room, 'room', rowNumber, errors, true),
    }
  })
}

function normalizeStudents(rows, errors) {
  const emails = new Set()
  const students = rows.map((row, index) => {
    const rowNumber = index + 2
    const email = normalizeEmail(row.student_email, 'student_email', rowNumber, errors)
    if (!email) errors.push(`Row ${rowNumber}: student_email is required.`)
    if (email && emails.has(email)) errors.push(`Row ${rowNumber}: student_email ${email} appears more than once.`)
    emails.add(email)
    const program = cleanText(row.program, 'program', rowNumber, errors, true)
    return {
      email,
      program,
      programId: slugify(program),
      section: cleanText(row.section, 'section', rowNumber, errors, true),
      year: cleanText(row.year, 'year', rowNumber, errors, true),
    }
  })
  return students
}

export async function parseTimetableWorkbook(file) {
  if (!file || !/\.(xlsx|xls)$/i.test(file.name)) {
    throw new Error('Choose an Excel workbook (.xlsx or .xls).')
  }
  if (file.size > maxUploadBytes) throw new Error('The workbook must be 5 MB or smaller.')

  const XLSX = await import('xlsx')
  let workbook
  try {
    workbook = XLSX.read(new Uint8Array(await file.arrayBuffer()), {
      type: 'array',
      cellDates: true,
      dense: false,
    })
  } catch {
    throw new Error('This workbook could not be opened. Use the Nexus timetable template and try again.')
  }
  const errors = []
  const classRows = readRows(workbook, 'Classes', errors, XLSX)
  const examRows = readRows(workbook, 'Exams', errors, XLSX)
  const studentRows = readRows(workbook, 'Students', errors, XLSX)
  if (!classRows.length) errors.push('The Classes sheet must contain at least one class row.')

  const classes = normalizeClasses(classRows, errors)
  const exams = normalizeExams(examRows, errors, XLSX)
  const students = normalizeStudents(studentRows, errors)
  validateClassConflicts(classes, errors)

  if (errors.length) throw new Error(errors.slice(0, 12).join('\n'))
  return {
    classes,
    exams,
    students,
    fileName: file.name,
    importedAt: new Date().toISOString(),
  }
}

export function loadInstituteTimetable(instituteSlug) {
  const storedValue = window.localStorage.getItem(storageKey(instituteSlug))
  if (!storedValue) return null
  let data
  try {
    data = JSON.parse(storedValue)
  } catch {
    throw new Error('Saved timetable data could not be read. Upload a valid workbook to replace it.')
  }
  if (!data || !Array.isArray(data.classes) || !Array.isArray(data.exams) || !Array.isArray(data.students)) {
    throw new Error('Saved timetable data has an invalid format. Upload a valid workbook to replace it.')
  }
  return data
}

export function saveInstituteTimetable(instituteSlug, data) {
  window.localStorage.setItem(storageKey(instituteSlug), JSON.stringify(data))
  window.dispatchEvent(new CustomEvent(scheduleEventName, { detail: { instituteSlug } }))
}

export function subscribeToInstituteTimetable(instituteSlug, onUpdate) {
  const key = storageKey(instituteSlug)
  const handleStorage = (event) => {
    if (event.key === key) onUpdate()
  }
  const handleCustom = (event) => {
    if (event.detail?.instituteSlug === instituteSlug) onUpdate()
  }
  window.addEventListener('storage', handleStorage)
  window.addEventListener(scheduleEventName, handleCustom)
  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener(scheduleEventName, handleCustom)
  }
}

export function getTimetablePrograms(classes) {
  const programs = new Map()
  classes.forEach((lesson) => {
    const existing = programs.get(lesson.programId) || {
      id: lesson.programId,
      label: lesson.program,
      sections: [],
    }
    if (!existing.sections.includes(lesson.section)) existing.sections.push(lesson.section)
    programs.set(lesson.programId, existing)
  })
  return [...programs.values()]
}

export function getStudentTimetableProfile(scheduleData, user) {
  const userEmail = String(user.email || '').trim().toLowerCase()
  const rosterProfile = scheduleData.students.find((student) => student.email === userEmail)
  if (rosterProfile) return rosterProfile
  if (user.program && user.section) {
    const program = String(user.program)
    return {
      program,
      programId: slugify(program),
      section: String(user.section),
      year: String(user.year || ''),
    }
  }
  return null
}

export function buildWeeklyGrid(classes) {
  const slots = new Map()
  classes.forEach((lesson) => {
    const slotKey = `${lesson.start}-${lesson.end}`
    const slot = slots.get(slotKey) || {
      time: `${lesson.start}–${lesson.end}`,
      lessons: {},
    }
    slot.lessons[days[lesson.day - 1]] = {
      subject: lesson.subject,
      teacher: lesson.teacherName,
      room: `${lesson.building}, ${lesson.room}`,
      kind: lesson.kind,
    }
    slots.set(slotKey, slot)
  })
  return [...slots.values()].sort((first, second) => first.time.localeCompare(second.time))
}

export function toTeacherSchedule(classes, teacherName, teacherEmail = '') {
  const normalizedName = teacherName.toLowerCase()
  const normalizedEmail = teacherEmail.toLowerCase()
  return classes.map((lesson) => ({
    ...lesson,
    course: lesson.program,
    instructor: lesson.teacherName,
    coordinator: lesson.coordinatorName,
    coordinatorCabin: lesson.coordinatorCabin || 'Not provided',
    isAssigned: (lesson.teacherEmail && lesson.teacherEmail === normalizedEmail)
      || lesson.teacherName.toLowerCase() === normalizedName,
  }))
}

export async function downloadTimetableTemplate() {
  const XLSX = await import('xlsx')
  const workbook = XLSX.utils.book_new()
  const classSheet = XLSX.utils.aoa_to_sheet([
    classHeaders,
    ['BTech CSE', 'A', '1st year', 'Monday', '09:00', '10:00', 'Engineering Mathematics I', 'Dr. Asha Rao', '', 'A-312', 'Academic Block A', '204', 'Class', '', 'Arjun Malhotra', '', 'C-12'],
    ['BTech CSE', 'A', '1st year', 'Monday', '10:15', '12:15', 'Database Systems Lab', 'Prof. Kabir Sen', '', 'A-214', 'Computer Science Block', 'Lab 03', 'Lab', 'Rohan Das', 'Arjun Malhotra', '', 'C-12'],
  ])
  classSheet['!cols'] = classHeaders.map((header) => ({ wch: Math.max(14, header.length + 2) }))
  XLSX.utils.book_append_sheet(workbook, classSheet, 'Classes')

  const examSheet = XLSX.utils.aoa_to_sheet([
    examHeaders,
    ['BTech CSE', 'A', '1st year', '2027-01-12', '10:00', '13:00', 'Engineering Mathematics I', 'Dr. Asha Rao', '', 'Examination Block', 'Exam Hall 1'],
  ])
  examSheet['!cols'] = examHeaders.map((header) => ({ wch: Math.max(14, header.length + 2) }))
  XLSX.utils.book_append_sheet(workbook, examSheet, 'Exams')

  const studentSheet = XLSX.utils.aoa_to_sheet([
    studentHeaders,
    ['student@example.edu', 'BTech CSE', 'A', '1st year'],
  ])
  studentSheet['!cols'] = studentHeaders.map((header) => ({ wch: Math.max(18, header.length + 2) }))
  XLSX.utils.book_append_sheet(workbook, studentSheet, 'Students')

  const instructions = [
    ['Nexus Campus timetable template'],
    ['Keep the sheet names and first-row column headers unchanged. Replace the sample rows with institute data.'],
    ['Classes: one row per class or lab. Use Monday through Saturday and 24-hour HH:MM time values.'],
    ['Exams: one row per exam and invigilator. Enter exam_date as YYYY-MM-DD or an Excel date.'],
    ['Students: map each student login email to program, section, and year so their timetable is scoped correctly.'],
    ['Teacher and batch coordinator email columns are optional; when present they help match accounts reliably.'],
    ['Uploading a workbook replaces the current demo schedule for this institute in this browser.'],
  ]
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(instructions), 'Instructions')
  XLSX.writeFile(workbook, 'nexus-campus-timetable-template.xlsx')
}
