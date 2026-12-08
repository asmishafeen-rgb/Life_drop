import { SearchX, UsersRound } from 'lucide-react'
import DonorCard from './DonorCard.jsx'

function DonorResults({
  donors,
  locationMode,
  request,
  sentDonorIds,
  sendingDonorId,
  onSendRequest,
}) {
  return (
    <section className="mt-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-red-700">Potential matches</p>
          <h2 className="mt-1 text-2xl font-bold">Nearby donor candidates</h2>
        </div>
        <span className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700">
          {donors.length} found
        </span>
      </div>

      <p className="mt-2 text-sm text-slate-500">
        {locationMode === 'radius'
          ? `Within approximately ${request.searchRadiusKm} km of the search origin.`
          : 'Matched by city and locality. Share location permission to enable radius filtering.'}
        {' '}Donor names, contact details, and exact coordinates are not shown.
      </p>

      {donors.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <SearchX className="mx-auto text-slate-400" size={34} />
          <h3 className="mt-4 font-semibold text-slate-800">No consented, verified donors found</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Try a wider radius or another locality. Donor results are sourced from verified donor records; no sample or fabricated donors are displayed.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {donors.map((donor) => (
            <DonorCard
              key={donor.donorId}
              donor={donor}
              onSendRequest={onSendRequest}
              isSent={sentDonorIds.includes(donor.donorId)}
              isSending={sendingDonorId === donor.donorId}
            />
          ))}
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-500">
        <UsersRound size={15} className="mt-0.5 shrink-0" />
        Compatibility results are preliminary and do not establish medical eligibility. Confirm all clinical details before proceeding.
      </p>
    </section>
  )
}

export default DonorResults
