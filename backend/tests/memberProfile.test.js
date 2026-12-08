const test = require('node:test')
const assert = require('node:assert/strict')
const Member = require('../src/models/Member')
const { updateMemberProfile } = require('../src/controllers/authController')

test('new member profiles can be saved before optional blood group is provided', async () => {
  const member = new Member({
    name: 'New Member',
    email: 'new-member@example.com',
    passwordHash: 'hashed-password',
  })

  await member.validate()
  assert.equal(member.bloodGroup, '')
  assert.equal(member.memberType, 'donor')
})

test('member profile updates are saved and returned to the authenticated member', async () => {
  const member = {
    _id: 'member-id',
    name: 'Old Name',
    email: 'member@example.com',
    role: 'member',
    isActive: true,
    async save() {
      this.wasSaved = true
    },
  }
  const originalFindById = Member.findById
  let responseBody
  Member.findById = () => ({ exec: async () => member })

  try {
    await updateMemberProfile(
      {
        user: { id: 'member-id' },
        body: {
          name: 'New Name',
          phone: '5551234567',
          memberType: 'both',
          bloodGroup: 'O+',
          city: 'Springfield',
          locality: 'Central',
        },
      },
      {
        json(body) {
          responseBody = body
          return this
        },
      },
      (error) => {
        throw error
      },
    )
  } finally {
    Member.findById = originalFindById
  }

  assert.equal(member.wasSaved, true)
  assert.equal(member.memberType, 'both')
  assert.deepEqual(responseBody.member, {
    id: 'member-id',
    name: 'New Name',
    email: 'member@example.com',
    role: 'member',
    phone: '5551234567',
    memberType: 'both',
    bloodGroup: 'O+',
    city: 'Springfield',
    locality: 'Central',
  })
})
