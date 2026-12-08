import { useState } from 'react'
import { ArrowRight, Droplet, Info } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const compatibleRedCellDonors = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': bloodGroups,
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
}

function CompatibilitySection() {
  const [recipientGroup, setRecipientGroup] = useState('A+')
  const compatibleDonors = compatibleRedCellDonors[recipientGroup]

  return (
    <section id="compatibility" className="scroll-mt-24 bg-white px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Learn the basics"
          title="Blood compatibility, made a little clearer."
          description="An educational overview of red blood cell ABO/Rh compatibility. Real transfusion decisions require clinical testing and qualified medical staff."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-3xl bg-gradient-to-br from-[#63122f] to-[#9b2447] p-6 text-white shadow-xl shadow-rose-950/10 sm:p-8">
            <label htmlFor="recipient-group" className="text-sm font-semibold text-rose-100">Choose a recipient blood group</label>
            <select
              id="recipient-group"
              value={recipientGroup}
              onChange={(event) => setRecipientGroup(event.target.value)}
              className="mt-3 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-rose-200 focus:ring-4 focus:ring-white/10"
            >
              {bloodGroups.map((group) => (
                <option key={group} value={group} className="bg-white text-slate-900">{group}</option>
              ))}
            </select>

            <div className="mt-8 flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.07] p-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-2xl font-bold text-rose-800">
                {recipientGroup}
              </span>
              <div>
                <p className="text-sm font-semibold">Red cell recipients</p>
                <p className="mt-1 text-xs text-rose-100/70">Illustrative compatibility groups</p>
              </div>
            </div>

            <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-rose-100/70">
              <Info size={15} className="mt-0.5 shrink-0" />
              Compatibility varies by blood component and clinical context. This guide is not a substitute for crossmatching.
            </p>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-[#fff9f9] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">Potential red cell donors</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-950">For recipient group {recipientGroup}</h3>
              </div>
              <span className="text-sm text-slate-500">{compatibleDonors.length} compatible group{compatibleDonors.length === 1 ? '' : 's'}</span>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {bloodGroups.map((group) => {
                const isCompatible = compatibleDonors.includes(group)
                return (
                  <div key={group} className={`rounded-2xl border p-4 transition-all ${isCompatible ? 'border-rose-200 bg-white shadow-sm shadow-rose-100' : 'border-slate-100 bg-white/50 opacity-45'}`}>
                    <span className={`grid h-9 w-9 place-items-center rounded-xl ${isCompatible ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-400'}`}>
                      <Droplet size={17} fill={isCompatible ? 'currentColor' : 'none'} />
                    </span>
                    <p className={`mt-4 text-xl font-semibold ${isCompatible ? 'text-slate-950' : 'text-slate-400'}`}>{group}</p>
                    <p className={`mt-1 text-[10px] font-bold uppercase tracking-wide ${isCompatible ? 'text-rose-700' : 'text-slate-400'}`}>
                      {isCompatible ? 'Potential match' : 'Not listed'}
                    </p>
                  </div>
                )
              })}
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-xs leading-5 text-slate-500">
              <ArrowRight size={14} className="text-rose-700" /> Select another group to explore this educational guide.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CompatibilitySection
