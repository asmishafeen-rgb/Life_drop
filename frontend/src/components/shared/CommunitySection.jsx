import { Award, CalendarHeart, HeartHandshake, Sparkles, Trophy } from 'lucide-react'

const recognitionIdeas = [
  { icon: HeartHandshake, label: 'Community care', detail: 'Recognize a generous spirit' },
  { icon: CalendarHeart, label: 'Giving journey', detail: 'Celebrate every milestone' },
  { icon: Trophy, label: 'Lifelong impact', detail: 'Honor a continued commitment' },
]

function CommunitySection() {
  return (
    <section id="community" className="scroll-mt-24 bg-[#fff9f9] px-5 py-20 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">Donor community</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Every act of care deserves to be seen.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Recognition should celebrate generosity, not turn it into a competition. Community badges are a design concept; no donation history or awarded badges are stored yet.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              <Sparkles size={15} /> Recognition concept — not live donor data
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {recognitionIdeas.map((idea, index) => {
              const Icon = idea.icon
              return (
                <article key={idea.label} className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-100/50">
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl ${index === 0 ? 'bg-rose-50 text-rose-700' : index === 1 ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-violet-700'}`}>
                    <Icon size={22} />
                  </div>
                  <p className="mt-6 text-base font-semibold text-slate-950">{idea.label}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{idea.detail}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    <Award size={12} /> Preview
                  </span>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CommunitySection
