import test from 'node:test'
import assert from 'node:assert/strict'
import {
  aggregateInventory,
  DEMO_INVENTORY,
  filterInventory,
  getAvailabilityStatus,
  normalizeInventoryResponse,
  shouldUseDemoInventory,
  summarizeInventory,
} from '../src/components/shared/availabilityData.js'

const noFilters = {
  bloodGroup: '',
  availability: 'all',
  city: '',
  hospital: '',
}

test('availability boundaries distinguish zero, low, medium, and high stock', () => {
  assert.equal(getAvailabilityStatus(0), 'zero')
  assert.equal(getAvailabilityStatus(5), 'low')
  assert.equal(getAvailabilityStatus(6), 'medium')
  assert.equal(getAvailabilityStatus(15), 'medium')
  assert.equal(getAvailabilityStatus(16), 'high')
  assert.throws(() => getAvailabilityStatus(-1), /non-negative/)
})

test('demo inventory produces the expected dynamic totals and stock groups', () => {
  const groups = aggregateInventory(DEMO_INVENTORY)
  const summary = summarizeInventory(groups)

  assert.deepEqual(groups.map(({ bloodGroup, units }) => [bloodGroup, units]), [
    ['A+', 24],
    ['A-', 4],
    ['B+', 12],
    ['B-', 3],
    ['AB+', 18],
    ['AB-', 6],
    ['O+', 30],
    ['O-', 5],
  ])
  assert.equal(summary.totalUnits, 102)
  assert.equal(summary.lowStockGroups, 3)
  assert.equal(summary.highStockGroups, 3)
  assert.equal(summary.verifiedHospitals, null)
})

test('group and availability filters include zero-stock groups in the low filter', () => {
  const groups = filterInventory(DEMO_INVENTORY, {
    ...noFilters,
    bloodGroup: 'o-',
    availability: 'low',
  })

  assert.deepEqual(groups.map((group) => group.bloodGroup), ['O-'])
  assert.equal(groups[0].status, 'low')
})

test('API data is restricted to verified hospitals and filters by city and hospital', () => {
  const inventory = normalizeInventoryResponse({
    inventory: [
      {
        bloodGroup: 'O+',
        units: 12,
        verified: true,
        hospital: {
          id: 'hospital-1',
          hospitalName: 'Central Hospital',
          city: 'Pune',
        },
        lastUpdated: '2026-12-07T10:00:00.000Z',
      },
      {
        bloodGroup: 'O+',
        units: 4,
        verificationStatus: 'approved',
        hospital: {
          id: 'hospital-2',
          hospitalName: 'West Hospital',
          city: 'Mumbai',
        },
      },
      {
        bloodGroup: 'A-',
        units: 0,
        verified: true,
        hospital: {
          id: 'hospital-1',
          hospitalName: 'Central Hospital',
          city: 'Pune',
        },
      },
      {
        bloodGroup: 'B+',
        units: 99,
        verificationStatus: 'pending',
      },
      {
        bloodGroup: 'AB+',
        units: 99,
        verified: true,
        verificationStatus: 'rejected',
      },
    ],
  })
  const results = filterInventory(inventory, {
    ...noFilters,
    city: 'Pune',
    hospital: 'Central Hospital',
  })
  const summary = summarizeInventory(results)

  assert.equal(inventory.length, 3)
  assert.equal(results.find((group) => group.bloodGroup === 'O+').units, 12)
  assert.equal(results.find((group) => group.bloodGroup === 'O+').lastUpdated, '2026-12-07T10:00:00.000Z')
  assert.equal(results.find((group) => group.bloodGroup === 'A-').status, 'zero')
  assert.equal(summary.totalUnits, 12)
  assert.equal(summary.verifiedHospitals, 1)
  assert.equal(summary.lowStockGroups, 1)
})

test('invalid API shapes are rejected and demo fallback is limited to development outages', () => {
  assert.throws(() => normalizeInventoryResponse({ data: [] }), /inventory array/)
  assert.equal(shouldUseDemoInventory({ response: { status: 500 } }, true), false)
  assert.equal(shouldUseDemoInventory({ response: { status: 404 } }, true), true)
  assert.equal(shouldUseDemoInventory({ response: { status: 404 } }, false), false)
  assert.equal(shouldUseDemoInventory({ isAxiosError: true }, true), true)
})
