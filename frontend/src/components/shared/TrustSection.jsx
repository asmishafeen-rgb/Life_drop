import { FileCheck2, LockKeyhole, ShieldCheck } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

function TrustSection() {
  return (
    <section id="about" className="scroll-mt-24 bg-[#fff9f9] px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="About LIFEDROP"
          title="Built around trust, not assumptions."
          description="A coordination platform for members and verified hospitals. Clinical decisions belong to qualified healthcare professionals."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <article id="privacy" className="scroll-mt-28 rounded-3xl border border-rose-100 bg-white p-6 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-700"><LockKeyhole size={22} /></span>
            <h3 className="mt-5 text-lg font-semibold text-slate-950">Privacy & safety</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              The current app keeps hospital verification documents private and limits donor match results to approved hospital workflows. Public inventory, hospital locations, and member contact details are not shown here.
            </p>
            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">
              Policy status: product summary only. A complete privacy policy must be reviewed and published before production use.
            </p>
          </article>
          <article id="terms" className="scroll-mt-28 rounded-3xl border border-rose-100 bg-white p-6 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-700"><FileCheck2 size={22} /></span>
            <h3 className="mt-5 text-lg font-semibold text-slate-950">Terms & responsible use</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              LIFEDROP supports coordination; it does not provide medical advice, guarantee donor availability, or replace clinical compatibility testing. Hospital professionals review each potential match.
            </p>
            <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">
              Terms status: development summary, not a binding agreement. Legal review is required before launch.
            </p>
          </article>
        </div>
        <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-slate-500">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-700" />
          For medical emergencies, contact local emergency services or a licensed healthcare provider.
        </p>
      </div>
    </section>
  )
}

export default TrustSection
