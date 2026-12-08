import { ChevronDown, CircleHelp } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

const questions = [
  {
    question: 'Can anyone create a blood request?',
    answer: 'Blood requests are created through approved hospital accounts. This helps keep requests organized and patient information within the hospital workflow.',
  },
  {
    question: 'Does a member profile mean I am a verified donor?',
    answer: 'No. A member can record an interest in donating, but donor verification and medical eligibility are separate processes and are not currently available through public member registration.',
  },
  {
    question: 'Are donor matches a medical confirmation?',
    answer: 'No. Matches are potential candidates only. Hospital professionals must confirm compatibility and clinical eligibility before contacting a donor.',
  },
  {
    question: 'Why can’t I see live blood availability or emergency alerts?',
    answer: 'There is no public inventory or emergency-alert API in the current platform. We intentionally show no estimated stock or sample active requests.',
  },
  {
    question: 'How do hospitals join the network?',
    answer: 'Hospitals can submit an application with their verification document. An administrator reviews the application before request tools become available.',
  },
]

function FAQSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-white px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Good to know"
          title="Questions, answered with care."
          description="A few details about how LIFEDROP works today."
        />
        <div className="mt-10 space-y-3">
          {questions.map((item) => (
            <details key={item.question} className="faq-item group rounded-2xl border border-slate-200 bg-white px-5 py-4 transition-colors open:border-rose-200 open:bg-rose-50/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 marker:hidden">
                <span className="flex items-center gap-3">
                  <CircleHelp size={17} className="shrink-0 text-rose-700" />
                  {item.question}
                </span>
                <ChevronDown size={17} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-1 pl-8 pr-6 pt-3 text-sm leading-6 text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQSection
