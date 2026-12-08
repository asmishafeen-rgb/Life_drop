import { Quote, Star } from 'lucide-react'
import SectionHeading from '../common/SectionHeading.jsx'

const sampleStories = [
  {
    role: 'Donor experience',
    quote: 'Sample story: “The registration flow helped me understand the next step before I was ready to donate.”',
  },
  {
    role: 'Hospital experience',
    quote: 'Sample story: “A clear request workflow made it easier for our team to organize the information we needed.”',
  },
  {
    role: 'Community experience',
    quote: 'Sample story: “I found a thoughtful way to stay connected to blood donation in my community.”',
  },
]

function TestimonialsSection() {
  return (
    <section id="stories" className="scroll-mt-24 bg-[#fff9f9] px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Community stories"
          title="Care is a story we build together."
          description="Illustrative development copy only. Replace each sample with a real, consented story before launch."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {sampleStories.map((story) => (
            <article key={story.role} className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-7">
              <span className="absolute -right-2 -top-3 text-rose-50"><Quote size={76} fill="currentColor" /></span>
              <span className="relative inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                <Star size={12} fill="currentColor" /> Sample — not a real testimonial
              </span>
              <p className="relative mt-6 text-base leading-7 text-slate-700">{story.quote}</p>
              <div className="mt-7 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-slate-900">{story.role}</p>
                <p className="mt-1 text-xs text-slate-500">Development placeholder · no real person depicted</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection
