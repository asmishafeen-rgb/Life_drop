import { ArrowDown, BadgeCheck, HeartHandshake, UserRoundPlus, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import SectionHeading from '../common/SectionHeading.jsx'

const steps = [
  {
    number: '01',
    title: 'Register',
    description: 'Create a member account or register your hospital with the details needed for your role.',
    icon: UserRoundPlus,
    accent: 'bg-rose-100 text-rose-700',
    to: '/login?role=member&register=1',
  },
  {
    number: '02',
    title: 'Verify',
    description: 'Hospitals submit documents for review before using the verified request workflow.',
    icon: BadgeCheck,
    accent: 'bg-violet-100 text-violet-700',
    to: '/hospital/register',
  },
  {
    number: '03',
    title: 'Connect',
    description: 'Approved hospital teams create requests and search for compatible, consented donor candidates.',
    icon: Workflow,
    accent: 'bg-orange-100 text-orange-700',
    to: '/login?role=hospital',
  },
  {
    number: '04',
    title: 'Donate',
    description: 'Donation and final eligibility are coordinated with qualified healthcare professionals.',
    icon: HeartHandshake,
    accent: 'bg-emerald-100 text-emerald-700',
    to: '/login?role=member&register=1',
  },
]

function ProcessSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="A simple, safe process"
          title="From sign-up to meaningful connection."
          description="Every step is designed around the right people, verified details, and responsible clinical decisions."
        />

        <div className="relative mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-8 hidden border-t border-dashed border-rose-200 lg:block" aria-hidden="true" />
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <Link key={step.number} to={step.to} className="process-card group relative rounded-3xl border border-slate-100 bg-white p-5 transition-all hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-100/50 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className={`relative z-10 grid h-16 w-16 place-items-center rounded-2xl ring-8 ring-white ${step.accent}`}>
                    <Icon size={25} />
                  </span>
                  <span className="text-sm font-bold tracking-widest text-slate-300">{step.number}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-slate-600">{step.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                  Learn more <ArrowDown size={13} className="-rotate-90 transition-transform group-hover:translate-x-1" />
                </span>
                {index < steps.length - 1 && (
                  <ArrowDown size={16} className="absolute -bottom-5 left-1/2 z-10 rotate-[-90deg] text-rose-300 sm:hidden" />
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default ProcessSection
