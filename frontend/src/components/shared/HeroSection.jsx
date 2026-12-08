import { ArrowRight, BadgeCheck, HeartPulse, MoveUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

function HeroSection() {
  return (
    <section className="hero-surface relative overflow-hidden">
      <div className="hero-grid absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-rose-400/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-36 bottom-0 h-[34rem] w-[34rem] rounded-full bg-fuchsia-400/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:pt-20 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:pb-28 lg:pt-24">
        <div className="reveal-in">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-rose-100 shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_14px_#6ee7b7]" />
            A more connected way to give
          </div>
          <h1 className="mt-7 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
            One drop can connect <span className="text-rose-200">a thousand lives.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-rose-100/80 sm:text-lg sm:leading-8">
            LIFEDROP brings hospitals and voluntary donors closer with secure requests, thoughtful matching, and people at the heart of every connection.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/login?role=hospital" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-rose-900 shadow-xl shadow-black/10 transition-all hover:-translate-y-0.5 hover:bg-rose-50">
              Find blood <ArrowRight size={17} />
            </Link>
            <Link to="/login?role=member&register=1" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10">
              Become a donor <MoveUpRight size={16} />
            </Link>
          </div>
          <Link to="/login?role=hospital" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-rose-200/80 transition-colors hover:text-white">
            <HeartPulse size={16} /> Hospital team? Create an emergency request
          </Link>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs font-medium text-rose-100/70">
            <span className="inline-flex items-center gap-2"><BadgeCheck size={15} className="text-rose-200" /> Verified hospital workflows</span>
            <span>Privacy-conscious by design</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem] reveal-in reveal-delay-1" aria-label="Decorative blood drop illustration">
          <div className="hero-orbit absolute inset-[6%] rounded-full border border-white/10" />
          <div className="hero-orbit hero-orbit-reverse absolute inset-[15%] rounded-full border border-dashed border-white/15" />
          <div className="hero-halo absolute inset-[17%] rounded-full bg-rose-400/20 blur-3xl" />

          <div className="relative grid aspect-square place-items-center">
            <div className="absolute left-[3%] top-[19%] z-10 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-xl shadow-black/10 backdrop-blur-xl float-slow">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-100/70">Blood group</span>
              <span className="mt-1 block text-2xl font-semibold">O−</span>
            </div>
            <div className="absolute right-[1%] top-[28%] z-10 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-xl shadow-black/10 backdrop-blur-xl float-slower">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-100/70">Blood group</span>
              <span className="mt-1 block text-2xl font-semibold">AB+</span>
            </div>
            <div className="absolute bottom-[13%] left-[12%] z-10 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-xl shadow-black/10 backdrop-blur-xl float-slower">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-100/70">Blood group</span>
              <span className="mt-1 block text-2xl font-semibold">A+</span>
            </div>

            <div className="relative z-0 grid h-[70%] w-[70%] place-items-center rounded-full border border-white/10 bg-white/[0.04] shadow-[inset_0_0_60px_rgba(255,255,255,0.06)] backdrop-blur-sm">
              <div className="drop-pulse absolute inset-4 rounded-full border border-rose-200/20" />
              <svg className="drop-illustration relative w-[54%] drop-shadow-[0_28px_35px_rgba(20,0,10,0.35)]" viewBox="0 0 220 270" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="lifedrop-fill" x1="30" y1="25" x2="190" y2="250" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFC5D5" />
                    <stop offset=".48" stopColor="#F75A7E" />
                    <stop offset="1" stopColor="#A30F38" />
                  </linearGradient>
                  <linearGradient id="lifedrop-shine" x1="65" y1="55" x2="112" y2="155" gradientUnits="userSpaceOnUse">
                    <stop stopColor="white" stopOpacity=".8" />
                    <stop offset="1" stopColor="white" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M110 8C92 43 23 111 23 170a87 87 0 0 0 174 0C197 111 128 43 110 8Z" fill="url(#lifedrop-fill)" />
                <path d="M87 73c-24 34-39 64-39 91 0 18 8 33 21 43" stroke="url(#lifedrop-shine)" strokeWidth="13" strokeLinecap="round" />
                <path d="M110 8C92 43 23 111 23 170a87 87 0 0 0 174 0C197 111 128 43 110 8Z" stroke="white" strokeOpacity=".22" strokeWidth="2" />
                <circle cx="110" cy="170" r="37" fill="white" fillOpacity=".15" />
                <path d="M110 151v38m-19-19h38" stroke="white" strokeWidth="8" strokeLinecap="round" />
              </svg>
              <div className="absolute bottom-[15%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-[#58152c]/70 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-rose-100 backdrop-blur">
                Every connection matters
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
