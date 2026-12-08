const test = require('node:test')
const assert = require('node:assert/strict')
const BloodRequest = require('../src/models/BloodRequest')
const Donor = require('../src/models/Donor')
const {
  compatibleBloodGroups,
  toPotentialDonor,
} = require('../src/utils/donorMatching')

test('red-cell matching uses recipient compatibility, not exact group only', () => {
  assert.deepEqual(compatibleBloodGroups('AB+', 'red_cells').sort(), [
    'A+', 'A-', 'AB+', 'AB-', 'B+', 'B-', 'O+', 'O-',
  ])
  assert.deepEqual(compatibleBloodGroups('O-', 'red_cells'), ['O-'])
})

test('whole blood and platelets use conservative identical-group matching', () => {
  assert.deepEqual(compatibleBloodGroups('B+', 'whole_blood'), ['B+'])
  assert.deepEqual(compatibleBloodGroups('B+', 'platelets'), ['B+'])
})

test('plasma compatibility is based on plasma donor ABO groups', () => {
  assert.deepEqual(compatibleBloodGroups('AB-', 'plasma'), ['AB+', 'AB-'])
  assert.deepEqual(compatibleBloodGroups('O+', 'plasma').sort(), [
    'A+', 'A-', 'AB+', 'AB-', 'B+', 'B-', 'O+', 'O-',
  ])
})

test('potential donor profiles include consent-safe display and donation details', () => {
  const lastDonationDate = new Date('2025-03-15T00:00:00.000Z')
  const potentialDonor = toPotentialDonor({
    donorCode: 'LD-0123456789',
    fullName: 'Private Donor Name',
    email: 'private@example.invalid',
    bloodGroup: 'O+',
    ageRange: '25-34',
    city: 'Test City',
    locality: 'Test Locality',
    availability: 'available',
    verificationStatus: 'verified',
    lastDonationDate,
    completedDonations: 4,
  })

  assert.equal(potentialDonor.displayName, 'Donor LD-0123456789')
  assert.equal(potentialDonor.bloodGroup, 'O+')
  assert.equal(potentialDonor.ageRange, '25-34')
  assert.equal(potentialDonor.city, 'Test City')
  assert.equal(potentialDonor.locality, 'Test Locality')
  assert.equal(potentialDonor.lastDonationDate, lastDonationDate)
  assert.equal(potentialDonor.completedDonations, 4)
  assert.equal(potentialDonor.verificationStatus, 'verified')
  assert.equal('fullName' in potentialDonor, false)
  assert.equal('email' in potentialDonor, false)
})

test('location is optional, but provided coordinates must be valid', async () => {
  const bloodRequest = new BloodRequest({
    hospitalId: '507f1f77bcf86cd799439011',
    hospitalSnapshot: {
      hospitalName: 'Test Hospital',
      address: '1 Test Street',
      locality: 'Test Locality',
      contactPhone: '555-0100',
    },
    bloodGroup: 'O+',
    component: 'red_cells',
    unitsRequired: 1,
    urgency: 'urgent',
    requiredAt: new Date(Date.now() + 60_000),
    patientName: 'Test Patient',
    patientNameNormalized: 'test patient',
    requiredDateKey: new Date(Date.now() + 60_000).toISOString().slice(0, 10),
    patientAge: 30,
    searchCity: 'Test City',
    searchLocality: 'Test Locality',
  })
  await assert.doesNotReject(() => bloodRequest.validate())

  bloodRequest.searchLocation = {
    type: 'Point',
    coordinates: [181, 90],
  }
  await assert.rejects(() => bloodRequest.validate(), /Coordinates must be/)

  const donor = new Donor({
    fullName: 'Test Donor',
    email: 'test-donor@example.invalid',
    bloodGroup: 'O+',
    ageRange: '25-34',
    city: 'Test City',
    locality: 'Test Locality',
    lastDonationDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    completedDonations: 2,
  })
  await assert.doesNotReject(() => donor.validate())

  donor.completedDonations = 2.5
  await assert.rejects(() => donor.validate(), /whole number/)
})
