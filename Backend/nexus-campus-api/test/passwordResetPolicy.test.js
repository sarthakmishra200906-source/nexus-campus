import assert from 'node:assert/strict'
import test from 'node:test'
import { canApprovePasswordReset, passwordResetApproverForRole } from '../src/security/passwordResetPolicy.js'
import { resetUserPassword } from '../src/security/resetUserPassword.js'

test('password reset requests use the configured approval chain', () => {
  assert.equal(passwordResetApproverForRole('admin'), 'super_admin')
  assert.equal(passwordResetApproverForRole('helpdesk'), 'admin')
  assert.equal(passwordResetApproverForRole('institute_admin'), 'helpdesk')
  assert.equal(passwordResetApproverForRole('student'), 'institute_admin')
  assert.equal(passwordResetApproverForRole('teacher'), 'institute_admin')
  assert.equal(passwordResetApproverForRole('batch_coordinator'), 'institute_admin')
  assert.equal(passwordResetApproverForRole('super_admin'), null)
})

test('institute admins can approve only reset requests from their own institute', () => {
  const request = {
    approverRole: 'institute_admin',
    instituteId: 'institute-a',
  }

  assert.equal(
    canApprovePasswordReset({ role: 'institute_admin', instituteId: 'institute-a' }, request),
    true,
  )
  assert.equal(
    canApprovePasswordReset({ role: 'institute_admin', instituteId: 'institute-b' }, request),
    false,
  )
})

test('requests cannot be approved by a role other than the assigned approver', () => {
  assert.equal(
    canApprovePasswordReset(
      { role: 'admin' },
      { approverRole: 'super_admin', instituteId: null },
    ),
    false,
  )
})

test('resetting a password updates the hash, increments the session version, and returns a temporary password', async () => {
  let updateFilter
  let updateDocument
  const users = {
    async updateOne(filter, update) {
      updateFilter = filter
      updateDocument = update
      return { modifiedCount: 1 }
    },
  }

  const password = await resetUserPassword(users, {
    _id: 'user-id',
    isActive: true,
    passwordHash: 'previous-hash',
  }, { instituteId: 'institute-id' })

  assert.equal(typeof password, 'string')
  assert.ok(password.length >= 20)
  assert.deepEqual(updateFilter, {
    _id: 'user-id',
    isActive: true,
    passwordHash: 'previous-hash',
    instituteId: 'institute-id',
  })
  assert.equal(typeof updateDocument.$set.passwordHash, 'string')
  assert.notEqual(updateDocument.$set.passwordHash, password)
  assert.deepEqual(updateDocument.$inc, { passwordVersion: 1 })
})

test('does not issue a temporary password when the account changed concurrently', async () => {
  const users = { async updateOne() { return { modifiedCount: 0 } } }
  const password = await resetUserPassword(users, {
    _id: 'user-id',
    isActive: true,
    passwordHash: 'previous-hash',
  })

  assert.equal(password, null)
})
