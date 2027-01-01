const teacherLeaveStoragePrefix = 'nexus-campus.demo.teacherLeaveRequests'
const coordinatorLeaveStoragePrefix = 'nexus-campus.demo.coordinatorLeaveRequests'
const leaveStatuses = ['Pending', 'Approved', 'Declined']

function storageKeyForInstitute(prefix, instituteSlug) {
  return `${prefix}.${encodeURIComponent(instituteSlug || 'unassigned')}`
}

function getRequests(storageKey) {
  const storedValue = window.localStorage.getItem(storageKey)
  if (!storedValue) return []

  let requests
  try {
    requests = JSON.parse(storedValue)
  } catch {
    throw new Error('Saved demo leave requests could not be read. Clear the local demo data and try again.')
  }

  if (!Array.isArray(requests)) {
    throw new Error('Saved demo leave requests have an invalid format.')
  }

  return requests
}

function updateRequest(requestId, status, message, storageKey) {
  if (!leaveStatuses.includes(status)) {
    throw new Error('Choose a valid leave request status.')
  }
  if (!message.trim()) {
    throw new Error('Add a message before updating this leave request.')
  }

  const requests = getRequests(storageKey)
  const requestExists = requests.some((request) => request.id === requestId)
  if (!requestExists) {
    throw new Error('That leave request is no longer available. Refresh the inbox and try again.')
  }

  const updatedRequests = requests.map((request) => (
    request.id === requestId
      ? { ...request, status, responseMessage: message.trim(), respondedAt: new Date().toISOString() }
      : request
  ))
  window.localStorage.setItem(storageKey, JSON.stringify(updatedRequests))
  return updatedRequests
}

export function getTeacherLeaveRequests(instituteSlug) {
  return getRequests(storageKeyForInstitute(teacherLeaveStoragePrefix, instituteSlug))
}

export function submitTeacherLeaveRequest(request, instituteSlug) {
  const key = storageKeyForInstitute(teacherLeaveStoragePrefix, instituteSlug)
  const requests = getTeacherLeaveRequests(instituteSlug)
  const newRequest = {
    ...request,
    id: window.crypto.randomUUID(),
    status: 'Pending',
    submittedAt: new Date().toISOString(),
  }
  window.localStorage.setItem(key, JSON.stringify([newRequest, ...requests]))
  return newRequest
}

export function updateTeacherLeaveRequest(requestId, status, message, instituteSlug) {
  return updateRequest(
    requestId,
    status,
    message,
    storageKeyForInstitute(teacherLeaveStoragePrefix, instituteSlug),
  )
}

export function getCoordinatorLeaveRequests(instituteSlug) {
  return getRequests(storageKeyForInstitute(coordinatorLeaveStoragePrefix, instituteSlug))
}

export function submitCoordinatorLeaveRequest(request, instituteSlug) {
  const key = storageKeyForInstitute(coordinatorLeaveStoragePrefix, instituteSlug)
  const requests = getCoordinatorLeaveRequests(instituteSlug)
  const newRequest = {
    ...request,
    id: window.crypto.randomUUID(),
    status: 'Pending',
    submittedAt: new Date().toISOString(),
  }
  window.localStorage.setItem(key, JSON.stringify([newRequest, ...requests]))
  return newRequest
}

export function updateCoordinatorLeaveRequest(requestId, status, message, instituteSlug) {
  return updateRequest(
    requestId,
    status,
    message,
    storageKeyForInstitute(coordinatorLeaveStoragePrefix, instituteSlug),
  )
}
