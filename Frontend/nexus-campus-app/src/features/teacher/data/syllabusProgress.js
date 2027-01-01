import { dateKey } from './teacherPortalData.js'
import { progressReasons, syllabusCourses } from './syllabusData.js'

const storageKeyPrefix = 'nexus-campus.demo.syllabusProgress'
const cycleDays = 6

function storageKeyForInstitute(instituteSlug) {
  return `${storageKeyPrefix}.${encodeURIComponent(instituteSlug || 'unassigned')}`
}

function readProgress(instituteSlug) {
  const storedValue = window.localStorage.getItem(storageKeyForInstitute(instituteSlug))
  if (!storedValue) return {}

  let progress
  try {
    progress = JSON.parse(storedValue)
  } catch {
    throw new Error('Saved demo syllabus progress could not be read. Clear the local demo data and try again.')
  }

  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
    throw new Error('Saved demo syllabus progress has an invalid format.')
  }

  return progress
}

function writeProgress(instituteSlug, progress) {
  window.localStorage.setItem(storageKeyForInstitute(instituteSlug), JSON.stringify(progress))
}

export function getSyllabusProgress(instituteSlug) {
  return readProgress(instituteSlug)
}

export function initializeSyllabusProgress(instituteSlug, assignments, today) {
  const progress = readProgress(instituteSlug)
  let changed = false

  for (const assignment of assignments) {
    if (progress[assignment.id]) continue
    progress[assignment.id] = {
      anchorDate: dateKey(today),
      completedTopicIds: [],
      completedAtByModule: {},
      moduleUpdates: {},
    }
    changed = true
  }

  if (changed) writeProgress(instituteSlug, progress)
  return progress
}

export function markSyllabusTopicComplete(instituteSlug, assignment, moduleId, topicId, today) {
  const progress = readProgress(instituteSlug)
  const assignmentProgress = progress[assignment.id]
  if (!assignmentProgress) {
    throw new Error('Syllabus progress has not been initialized. Reopen this page and try again.')
  }

  const course = syllabusCourses.find((item) => item.id === assignment.courseId)
  const moduleIndex = course?.modules.findIndex((item) => item.id === moduleId) ?? -1
  const module = course?.modules[moduleIndex]
  if (!module?.topics.includes(topicId)) {
    throw new Error('That syllabus topic could not be found.')
  }

  const completedModules = assignmentProgress.completedAtByModule
  if (moduleIndex > 0 && !completedModules[course.modules[moduleIndex - 1].id]) {
    throw new Error('Complete the previous module before marking this topic.')
  }
  if (assignmentProgress.completedTopicIds.includes(topicId)) {
    throw new Error('This topic is already marked complete.')
  }

  assignmentProgress.completedTopicIds.push(topicId)
  const moduleCompleted = module.topics.every((topic) => assignmentProgress.completedTopicIds.includes(topic))
  if (moduleCompleted) {
    assignmentProgress.completedAtByModule[module.id] = dateKey(today)
  }
  writeProgress(instituteSlug, progress)
  return progress
}

export function reportSyllabusProgress(instituteSlug, assignment, moduleId, reason, details, today) {
  if (!progressReasons.includes(reason)) {
    throw new Error('Choose a reason for the incomplete module.')
  }
  if (reason === 'Other' && !details.trim()) {
    throw new Error('Add details when selecting Other.')
  }

  const progress = readProgress(instituteSlug)
  const assignmentProgress = progress[assignment.id]
  if (!assignmentProgress) {
    throw new Error('Syllabus progress has not been initialized. Reopen this page and try again.')
  }

  const course = syllabusCourses.find((item) => item.id === assignment.courseId)
  const moduleIndex = course?.modules.findIndex((item) => item.id === moduleId) ?? -1
  const module = course?.modules[moduleIndex]
  if (!module) throw new Error('That syllabus module could not be found.')
  if (assignmentProgress.completedAtByModule[module.id]) {
    throw new Error('This module is already complete.')
  }
  if (moduleIndex > 0 && !assignmentProgress.completedAtByModule[course.modules[moduleIndex - 1].id]) {
    throw new Error('Complete the previous module before reporting progress here.')
  }

  const dueDate = getModuleDueDate(assignmentProgress, course, moduleIndex)
  if (dateKey(today) < dueDate) {
    throw new Error('Progress updates can be submitted when the six-day check-in is due.')
  }

  const moduleUpdate = assignmentProgress.moduleUpdates[module.id] || { reports: [] }
  moduleUpdate.reports.push({
    reason,
    details: details.trim(),
    submittedAt: new Date().toISOString(),
  })
  moduleUpdate.nextDueDate = addDays(dateKey(today), cycleDays)
  assignmentProgress.moduleUpdates[module.id] = moduleUpdate
  writeProgress(instituteSlug, progress)
  return progress
}

export function summarizeSyllabusAssignment(assignment, progress, today) {
  const course = syllabusCourses.find((item) => item.id === assignment.courseId)
  const assignmentProgress = progress[assignment.id] || {
    anchorDate: dateKey(today),
    completedTopicIds: [],
    completedAtByModule: {},
    moduleUpdates: {},
  }
  const completedTopics = assignmentProgress?.completedTopicIds || []
  const allTopics = course.modules.flatMap((module) => module.topics)
  const completedCount = allTopics.filter((topic) => completedTopics.includes(topic)).length
  const activeModuleIndex = course.modules.findIndex(
    (module) => !assignmentProgress?.completedAtByModule[module.id],
  )
  const activeModule = activeModuleIndex === -1 ? null : course.modules[activeModuleIndex]
  const lastReport = activeModule
    ? assignmentProgress?.moduleUpdates[activeModule.id]?.reports.at(-1)
    : null
  const dueDate = activeModuleIndex === -1
    ? null
    : getModuleDueDate(assignmentProgress, course, activeModuleIndex)
  const updateDue = dueDate !== null && dateKey(today) >= dueDate
  const status = !activeModule
    ? 'Complete'
    : activeModuleIndex > 0 && !assignmentProgress?.completedAtByModule[course.modules[activeModuleIndex - 1].id]
      ? 'Not started'
      : updateDue
        ? 'Progress update due'
        : 'In progress'

  return {
    subject: course.subject,
    completedCount,
    totalTopics: allTopics.length,
    completionPercent: Math.round((completedCount / allTopics.length) * 100),
    activeModule,
    dueDate,
    lastReport,
    status,
  }
}

function getModuleDueDate(assignmentProgress, course, moduleIndex) {
  const module = course.modules[moduleIndex]
  const scheduledDueDate = moduleIndex === 0
    ? assignmentProgress.anchorDate
    : assignmentProgress.completedAtByModule[course.modules[moduleIndex - 1].id]
  const nextDueDate = assignmentProgress.moduleUpdates[module.id]?.nextDueDate
  return nextDueDate || addDays(scheduledDueDate, cycleDays)
}

function addDays(date, amount) {
  const result = new Date(`${date}T12:00:00`)
  result.setDate(result.getDate() + amount)
  return dateKey(result)
}
