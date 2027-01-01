const approverByRole = Object.freeze({
  admin: 'super_admin',
  helpdesk: 'admin',
  institute_admin: 'helpdesk',
  student: 'institute_admin',
  teacher: 'institute_admin',
  batch_coordinator: 'institute_admin',
})

const reviewerRoles = new Set(['super_admin', 'admin', 'helpdesk', 'institute_admin'])

export function passwordResetApproverForRole(role) {
  return Object.prototype.hasOwnProperty.call(approverByRole, role)
    ? approverByRole[role]
    : null
}

function sameId(left, right) {
  return left != null && right != null && String(left) === String(right)
}

export function canApprovePasswordReset(actor, resetRequest) {
  if (!actor || !resetRequest || actor.role !== resetRequest.approverRole) return false
  if (!reviewerRoles.has(actor.role)) return false
  if (actor.role === 'institute_admin') {
    return sameId(actor.instituteId, resetRequest.instituteId)
  }
  return true
}
