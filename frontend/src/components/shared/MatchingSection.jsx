import {
  Activity,
  ArrowRight,
  Check,
  GitBranch,
  HeartPulse,
  MapPin,
  ShieldCheck,
} from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

const matchingSignals = [
  {
    title: 'Compatibility first',
    text: 'Blood group and component compatibility narrow the candidate pool.',
    icon: HeartPulse,
  },
  {
    title: 'Availability matters',
    text: 'Only available, verified donor profiles with matching consent are considered.',
    icon: Activity,
  },
  {
    title: 'Locality-aware',
    text: 'Search locality and an optional, consented radius help prioritize nearby matches.',
    icon: MapPin,
  },
  {
    title: 'Priority queue',
    text: 'Potential candidates are prioritized so hospital teams can review the most relevant matches.',
    icon: GitBranch,
  },
]

function MatchingSection() {
  return (
    <section id="matching" className="scroll-mt-24 overflow-hidden bg-[#24141e] px-5 py-20 text-white sm:py-24 lg:px-8">
      <div className="pointer-events-none absolute" aria-hidden="true" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Smart donor matching"
          title="More signal. Less noise."
          description="LIFEDROP helps approved hospitals find potential matches while keeping final medical decisions with the care team."
          light
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {matchingSignals.map((signal, index) => {
            const Icon = signal.icon
            return (
              <article key={signal.title} className="matching-card group rounded-3xl border border-white/10 bg-white/[0.045] p-5 transition-all hover:-translate-y-1 hover:border-rose-200/30 hover:bg-white/[0.08] sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-500/15 text-rose-200">
                    <Icon size={20} />
                  </span>
                  <span className="text-xs font-bold tracking-[0.18em] text-white/30">0{index + 1}</span>
                </div>
                <h3 className="mt-6 font-semibold text-white">{signal.title}</h3>
                <p className="mt-2 text-sm leading-6 text-rose-100/65">{signal.text}</p>
                <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
                  <span className="matching-progress block h-full rounded-full bg-gradient-to-r from-rose-300 to-red-600" style={{ '--progress-delay': `${index * 180}ms` }} />
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-6 flex flex-col gap-5 rounded-3xl border border-rose-200/10 bg-gradient-to-r from-rose-500/10 via-white/[0.03] to-fuchsia-400/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200">
              <ShieldCheck size={19} />
            </span>
            <div>
              <p className="font-semibold">A match is a starting point, never a medical decision.</p>
              <p className="mt-1 text-sm leading-6 text-rose-100/65">
                Hospital professionals confirm eligibility and compatibility before contacting a donor.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-wide text-rose-200">
            <Check size={15} /> Human-reviewed connection <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </section>
  )
}

export default MatchingSection
