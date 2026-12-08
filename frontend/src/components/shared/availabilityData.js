export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export const STOCK_THRESHOLDS = {
  lowMaximum: 5,
  mediumMaximum: 15,
}

export const DEMO_INVENTORY = [
  { bloodGroup: 'A+', units: 24, lastUpdated: null },
  { bloodGroup: 'A-', units: 4, lastUpdated: null },
  { bloodGroup: 'B+', units: 12, lastUpdated: null },
  { bloodGroup: 'B-', units: 3, lastUpdated: null },
  { bloodGroup: 'AB+', units: 18, lastUpdated: null },
  { bloodGroup: 'AB-', units: 6, lastUpdated: null },
  { bloodGroup: 'O+', units: 30, lastUpdated: null },
  { bloodGroup: 'O-', units: 5, lastUpdated: null },
]

export function getAvailabilityStatus(units) {
  if (!Number.isFinite(units) || units < 0) {
    throw new TypeError('Inventory units must be a non-negative number')
  }
  if (units === 0) return 'zero'
  if (units <= STOCK_THRESHOLDS.lowMaximum) return 'low'
  if (units <= STOCK_THRESHOLDS.mediumMaximum) return 'medium'
  return 'high'
}

function isVerifiedInventoryRecord(record) {
  const hospital = record.hospital || {}
  const verificationStatus = record.verificationStatus || hospital.verificationStatus
  if (verificationStatus && verificationStatus !== 'approved') return false

  return (
    record.verified === true ||
    record.hospitalVerified === true ||
    hospital.verified === true ||
    verificationStatus === 'approved'
  )
}

export function normalizeInventoryResponse(payload) {
  const records = Array.isArray(payload) ? payload : payload?.inventory
  if (!Array.isArray(records)) {
    throw new TypeError('Inventory response must contain an inventory array')
  }

  return records.filter(isVerifiedInventoryRecord).map((record) => {
    const hospital = record.hospital || {}
    const bloodGroup = String(record.bloodGroup || '').trim().toUpperCase()
    const units = Number(record.units ?? record.availableUnits)

    if (!BLOOD_GROUPS.includes(bloodGroup) || !Number.isInteger(units) || units < 0) {
      throw new TypeError('Inventory records must include a valid blood group and non-negative whole units')
    }

    const timestamp = record.lastUpdated || record.updatedAt || null
    const parsedTimestamp = timestamp ? new Date(timestamp) : null

    return {
      bloodGroup,
      units,
      lastUpdated:
        parsedTimestamp && Number.isFinite(parsedTimestamp.getTime())
          ? parsedTimestamp.toISOString()
          : null,
      hospitalId: String(record.hospitalId || hospital.id || hospital._id || ''),
      hospitalName: String(record.hospitalName || hospital.hospitalName || ''),
      city: String(record.city || hospital.city || ''),
      locality: String(record.locality || hospital.locality || ''),
      verified: true,
    }
  })
}

export function aggregateInventory(records) {
  return BLOOD_GROUPS.map((bloodGroup) => {
    const matchingRecords = records.filter((record) => record.bloodGroup === bloodGroup)
    if (matchingRecords.length === 0) {
      return {
        bloodGroup,
        units: null,
        status: 'unpublished',
        lastUpdated: null,
        records: [],
      }
    }

    const timestamps = matchingRecords
      .map((record) => record.lastUpdated)
      .filter(Boolean)
      .map((timestamp) => new Date(timestamp).getTime())
      .filter(Number.isFinite)

    return {
      bloodGroup,
      units: matchingRecords.reduce((total, record) => total + record.units, 0),
      status: getAvailabilityStatus(
        matchingRecords.reduce((total, record) => total + record.units, 0),
      ),
      lastUpdated: timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null,
      records: matchingRecords,
    }
  })
}

export function filterInventory(records, filters) {
  const city = filters.city.trim().toLocaleLowerCase()
  const hospital = filters.hospital.trim().toLocaleLowerCase()
  const groupSearch = filters.bloodGroup.trim().toLocaleLowerCase()
  const scopedRecords = records.filter((record) => {
    const matchesCity = !city || String(record.city || '').toLocaleLowerCase() === city
    const matchesHospital =
      !hospital || String(record.hospitalName || '').toLocaleLowerCase() === hospital
    return matchesCity && matchesHospital
  })

  return aggregateInventory(scopedRecords).filter((group) => {
    const matchesGroup =
      !groupSearch || group.bloodGroup.toLocaleLowerCase().includes(groupSearch)
    const matchesAvailability =
      filters.availability === 'all' ||
      (filters.availability === 'low' && ['low', 'zero'].includes(group.status)) ||
      group.status === filters.availability
    return matchesGroup && matchesAvailability
  })
}

export function summarizeInventory(groups) {
  const publishedGroups = groups.filter((group) => group.status !== 'unpublished')
  if (publishedGroups.length === 0) {
    return {
      hasInventory: false,
      totalUnits: null,
      verifiedHospitals: null,
      lowStockGroups: null,
      highStockGroups: null,
    }
  }

  const hospitalKeys = new Set()
  publishedGroups.forEach((group) => {
    group.records.forEach((record) => {
      if (!record.verified) return
      const key = record.hospitalId || record.hospitalName
      if (key) hospitalKeys.add(key.toLocaleLowerCase())
    })
  })

  return {
    hasInventory: true,
    totalUnits: publishedGroups.reduce((total, group) => total + group.units, 0),
    verifiedHospitals: hospitalKeys.size || null,
    lowStockGroups: publishedGroups.filter((group) => ['low', 'zero'].includes(group.status)).length,
    highStockGroups: publishedGroups.filter((group) => group.status === 'high').length,
  }
}

export function shouldUseDemoInventory(error, isDevelopment) {
  return Boolean(
    isDevelopment &&
    ((error.isAxiosError && !error.response) ||
      error.response?.status === 404 ||
      error.response?.status === 501),
  )
}
