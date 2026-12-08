import { useState } from 'react'
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Send,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'

function formatDonationDate(value) {
  if (!value) return 'Not provided'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not provided'
    : date.toLocaleDateString()
}

function DonorCard({ donor, onSendRequest, isSent, isSending }) {
  const [confirmedByHospital, setConfirmedByHospital] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const displayName = donor.displayName || `Donor ${donor.donorId}`
  const isVerified = donor.verificationStatus === 'verified'

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-red-700" />
            <h3 className="text-lg font-bold text-slate-900">{displayName}</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">Display ID: {donor.donorId}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          donor.availability === 'available'
            ? 'bg-green-50 text-green-700'
            : 'bg-slate-100 text-slate-600'
        }`}>
          {donor.availability === 'available' ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-red-50 p-3">
          <p className="text-xs text-slate-500">Blood group</p>
          <p className="mt-1 text-xl font-bold text-red-700">{donor.bloodGroup}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Age range</p>
          <p className="mt-1 font-semibold text-slate-800">{donor.ageRange || 'Not provided'}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm text-slate-600">
        <p className="flex items-center gap-1.5">
          <MapPin size={15} />
          {[donor.locality, donor.city].filter(Boolean).join(', ') || 'Location not provided'}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <p>
            <span className="block text-xs text-slate-500">Last donation</span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-medium text-slate-800">
              <CalendarDays size={14} />
              {formatDonationDate(donor.lastDonationDate)}
            </span>
          </p>
          <p>
            <span className="block text-xs text-slate-500">Completed donations</span>
            <span className="mt-1 block font-medium text-slate-800">
              {donor.completedDonations ?? 'Not provided'}
            </span>
          </p>
        </div>
        <p className={`inline-flex items-center gap-1.5 ${isVerified ? 'text-green-700' : 'text-amber-700'}`}>
          {isVerified ? <BadgeCheck size={15} /> : <ShieldCheck size={15} />}
          {isVerified ? 'Verified donor' : 'Verification not confirmed'}
        </p>
        <p className="text-xs text-slate-500">Approx. distance: {donor.approximateDistance || 'Not shared'}</p>
      </div>

      <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
        Potential match only. Medical eligibility must be confirmed by hospital personnel.
      </p>

      <button
        type="button"
        onClick={() => setIsProfileOpen(true)}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        <UserRound size={16} />
        View Profile
      </button>

      <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-600">
        <input
          type="checkbox"
          checked={confirmedByHospital}
          onChange={(event) => setConfirmedByHospital(event.target.checked)}
          className="mt-1 accent-red-700"
          disabled={isSent}
        />
        Hospital personnel confirm they reviewed compatibility and eligibility before contacting this donor.
      </label>

      <button
        type="button"
        onClick={() => onSendRequest(donor)}
        disabled={!confirmedByHospital || isSent || isSending || donor.availability !== 'available'}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isSent ? <CheckCircle2 size={16} /> : <Send size={16} />}
        {isSent ? 'Request recorded' : isSending ? 'Recording…' : 'Send Blood Request'}
      </button>
      <p className="mt-2 text-center text-xs text-slate-500">
        Sending records the request; donor notification delivery is not currently enabled.
      </p>

      {isProfileOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsProfileOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`donor-profile-${donor.donorId}`}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Donor profile</p>
                <h2 id={`donor-profile-${donor.donorId}`} className="mt-1 text-xl font-bold text-slate-900">
                  {displayName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                aria-label="Close donor profile"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-500">Blood group</dt><dd className="mt-1 font-semibold text-red-700">{donor.bloodGroup}</dd></div>
              <div><dt className="text-slate-500">Age range</dt><dd className="mt-1 font-medium">{donor.ageRange || 'Not provided'}</dd></div>
              <div><dt className="text-slate-500">City</dt><dd className="mt-1 font-medium">{donor.city || 'Not provided'}</dd></div>
              <div><dt className="text-slate-500">Locality</dt><dd className="mt-1 font-medium">{donor.locality || 'Not provided'}</dd></div>
              <div><dt className="text-slate-500">Availability</dt><dd className="mt-1 font-medium capitalize">{donor.availability || 'Not provided'}</dd></div>
              <div><dt className="text-slate-500">Verification</dt><dd className="mt-1 font-medium">{isVerified ? 'Verified' : 'Not confirmed'}</dd></div>
              <div><dt className="text-slate-500">Last donation</dt><dd className="mt-1 font-medium">{formatDonationDate(donor.lastDonationDate)}</dd></div>
              <div><dt className="text-slate-500">Completed donations</dt><dd className="mt-1 font-medium">{donor.completedDonations ?? 'Not provided'}</dd></div>
            </dl>
            <p className="mt-5 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              Donor name and contact details are kept private. Confirm clinical eligibility with hospital personnel before proceeding.
            </p>
          </section>
        </div>
      )}
    </article>
  )
}

export default DonorCard
