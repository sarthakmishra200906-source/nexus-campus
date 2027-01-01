import { dateKey } from '../../teacher/data/teacherPortalData.js'

const storageKeyPrefix = 'nexus-campus.demo.extraClassPlans'

export const monthlyExtraClassLimit = 5

const mockFaculty = [
  {
    id: 'dr-asha-rao',
    name: 'Dr. Asha Rao',
    subjects: ['Engineering Mathematics I', 'Differential Calculus', 'Linear Algebra'],
    monthlyBaseline: 5,
    freePeriods: ['1-11:00', '2-13:00', '3-11:00', '4-13:00', '5-13:00', '6-09:00'],
  },
  {
    id: 'prof-kabir-sen',
    name: 'Prof. Kabir Sen',
    subjects: ['Engineering Mathematics I', 'Differential Calculus', 'Linear Algebra'],
    monthlyBaseline: 5,
    freePeriods: ['1-09:00', '2-09:00', '3-11:00', '4-11:00', '5-13:00', '6-09:00'],
  },
  {
    id: 'dr-meera-iyer',
    name: 'Dr. Meera Iyer',
    subjects: ['Engineering Mathematics I', 'Differential Calculus', 'Introduction to Statistics'],
    monthlyBaseline: 3,
    freePeriods: ['1-13:00', '2-13:00', '3-11:00', '4-13:00', '5-13:00'],
  },
  {
    id: 'prof-dev-patel',
    name: 'Prof. Dev Patel',
    subjects: ['Programming Fundamentals', 'Linear Algebra'],
    monthlyBaseline: 4,
    freePeriods: ['1-11:00', '2-09:00', '3-13:00', '4-09:00', '5-11:00'],
  },
]

function storageKey(instituteSlug) {
  return `${storageKeyPrefix}.${encodeURIComponent(instituteSlug || 'unassigned')}`
}

export function getExtraClassCandidates(currentTeacherName) {
  return [
    {
      id: 'current-teacher',
      name: currentTeacherName,
      subjects: ['Engineering Mathematics I', 'Differential Calculus', 'Linear Algebra'],
      monthlyBaseline: 5,
      freePeriods: ['1-13:00', '2-13:00', '3-11:00', '4-13:00', '5-13:00'],
    },
    ...mockFaculty,
  ]
}

export function getExtraClassPlans(instituteSlug) {
  const storedValue = window.localStorage.getItem(storageKey(instituteSlug))
  if (!storedValue) return []

  let plans
  try {
    plans = JSON.parse(storedValue)
  } catch {
    throw new Error('Saved demo extra-class plans could not be read. Clear the local demo data and try again.')
  }

  if (!Array.isArray(plans)) {
    throw new Error('Saved demo extra-class plans have an invalid format.')
  }
  return plans
}

export function addExtraClassPlan(instituteSlug, plan) {
  const plans = getExtraClassPlans(instituteSlug)
  const newPlan = {
    ...plan,
    id: window.crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  window.localStorage.setItem(storageKey(instituteSlug), JSON.stringify([newPlan, ...plans]))
  return newPlan
}

export function getMonthlyExtraClassCount(candidate, plans, monthKey) {
  const plannedCount = plans.filter(
    (plan) => plan.teacherId === candidate.id && plan.date.startsWith(monthKey),
  ).length
  return candidate.monthlyBaseline + plannedCount
}

export function isOnApprovedLeave(teacherName, date, leaveRequests) {
  const selectedDate = dateKey(date)
  return leaveRequests.some((request) => (
    request.teacherName === teacherName
    && request.status === 'Approved'
    && request.startDate <= selectedDate
    && request.endDate >= selectedDate
  ))
}
