const Donor = require('../models/Donor')

const redCellCompatibility = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
}

const plasmaDonorAbos = {
  A: ['A', 'AB'],
  B: ['B', 'AB'],
  AB: ['AB'],
  O: ['A', 'B', 'AB', 'O'],
}

function compatibleBloodGroups(recipientGroup, component) {
  if (component === 'whole_blood' || component === 'platelets') {
    return [recipientGroup]
  }
  if (component === 'red_cells') return redCellCompatibility[recipientGroup] || []

  const recipientAbo = recipientGroup.replace(/[+-]/, '')
  const donorAbos = plasmaDonorAbos[recipientAbo] || []
  return donorAbos.flatMap((abo) => [`${abo}+`, `${abo}-`])
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function distanceBand(distanceMeters) {
  const distanceKm = distanceMeters / 1000
  if (distanceKm < 5) return '<5 km'
  if (distanceKm < 10) return '5-10 km'
  if (distanceKm < 25) return '10-25 km'
  if (distanceKm < 50) return '25-50 km'
  return '50+ km'
}

function toPotentialDonor(donor) {
  return {
    donorId: donor.donorCode,
    displayName: `Donor ${donor.donorCode}`,
    bloodGroup: donor.bloodGroup,
    ageRange: donor.ageRange || null,
    locality: donor.locality,
    city: donor.city,
    lastDonationDate: donor.lastDonationDate || null,
    completedDonations: donor.completedDonations ?? null,
    approximateDistance: Number.isFinite(donor.distanceMeters)
      ? distanceBand(donor.distanceMeters)
      : 'Not shared',
    availability: donor.availability,
    verificationStatus: donor.verificationStatus,
    clinicalReviewRequired: true,
  }
}

async function findPotentialDonors(bloodRequest, radiusKm) {
  const compatibleGroups = compatibleBloodGroups(
    bloodRequest.bloodGroup,
    bloodRequest.component,
  )
  const query = {
    bloodGroup: { $in: compatibleGroups },
    availability: { $in: ['available', 'unavailable'] },
    verificationStatus: 'verified',
    matchingConsent: true,
    isActive: true,
  }

  const coordinates = bloodRequest.searchLocation?.coordinates
  let donors

  if (coordinates?.length === 2) {
    donors = await Donor.aggregate([
      {
        $geoNear: {
          near: bloodRequest.searchLocation,
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          key: 'location',
          query,
        },
      },
      {
        $addFields: {
          availabilityPriority: {
            $cond: [{ $eq: ['$availability', 'available'] }, 0, 1],
          },
        },
      },
      { $sort: { availabilityPriority: 1, distanceMeters: 1 } },
      { $limit: 50 },
      {
        $project: {
          donorCode: 1,
          bloodGroup: 1,
          ageRange: 1,
          city: 1,
          locality: 1,
          lastDonationDate: 1,
          completedDonations: 1,
          availability: 1,
          verificationStatus: 1,
          distanceMeters: 1,
        },
      },
    ])
  } else {
    const city = bloodRequest.searchCity?.trim()
    const locality = bloodRequest.searchLocality?.trim()
    if (!city && !locality) return []

    if (city) query.city = new RegExp(`^${escapeRegex(city)}$`, 'i')
    if (locality) query.locality = new RegExp(`^${escapeRegex(locality)}$`, 'i')
    if (bloodRequest.searchPostalCode) {
      query.postalCode = bloodRequest.searchPostalCode
    }

    donors = await Donor.find(query)
      .select(
        'donorCode bloodGroup ageRange city locality lastDonationDate completedDonations availability verificationStatus',
      )
      .limit(50)
      .lean()
    donors.sort((left, right) => {
      if (left.availability === right.availability) return 0
      return left.availability === 'available' ? -1 : 1
    })
  }

  return donors.map(toPotentialDonor)
}

module.exports = {
  compatibleBloodGroups,
  findPotentialDonors,
  toPotentialDonor,
}
