import { AlertTriangle, ArrowRight, BellRing, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import SectionHeading from '../common/SectionHeading.jsx'

function EmergencySection() {
  return (
    <section id="emergency" className="scroll-mt-24 bg-white px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Urgent needs"
          title="When timing matters, trust the verified path."
          description="Emergency requests are created and managed by approved hospitals. Patient details remain private to the hospital team."
        />

        <div className="mt-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4b1028] via-[#731534] to-[#9f2141] p-6 text-white shadow-2xl shadow-rose-950/15 sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-100/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-rose-100">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                Verified request channel
              </span>
              <h3 className="mt-5 max-w-lg text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                Real urgency deserves real, verified information.
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-6 text-rose-100/75">
                Public emergency alerts aren’t available yet. We don’t display invented requests, locations, or unit counts.
              </p>
              <Link to="/login?role=hospital" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-rose-900 transition-all hover:-translate-y-0.5 hover:bg-rose-50">
                Hospital sign in <ArrowRight size={16} />
              </Link>
            </div>

            <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-200/10 text-rose-100">
                  <BellRing size={22} />
                </span>
                <div>
                  <p className="font-semibold">No public emergency alerts</p>
                  <p className="mt-1 text-sm leading-6 text-rose-100/70">
                    Active requests are not exposed through a public API. Approved hospitals can manage requests in their secure portal.
                  </p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-xs text-rose-100/75">
                  <ShieldCheck size={15} className="text-emerald-200" /> Hospital-verification workflow
                </div>
                <div className="flex items-center gap-2 text-xs text-rose-100/75">
                  <AlertTriangle size={15} className="text-amber-200" /> Clinical review stays with care teams
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EmergencySection
