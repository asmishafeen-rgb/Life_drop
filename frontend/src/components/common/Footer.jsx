import { ArrowUpRight, Droplet, HeartHandshake } from 'lucide-react'
import { Link } from 'react-router-dom'

const copyrightYear = new Date().getFullYear()

function Footer() {
  return (
    <footer id="contact" className="bg-[#17121a] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8 lg:py-16">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-700 text-white">
              <Droplet size={21} fill="currentColor" />
            </span>
            LIFE<span className="-ml-2 text-rose-300">DROP</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-slate-400">
            A thoughtful connection between hospitals and voluntary blood donors, built around consent and clinical review.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-rose-200">
            <HeartHandshake size={15} /> Built for the moments that matter.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li><a href="#availability" className="transition-colors hover:text-white">Blood availability</a></li>
            <li><a href="#nearby-hospitals" className="transition-colors hover:text-white">Find hospitals</a></li>
            <li><a href="#how-it-works" className="transition-colors hover:text-white">How it works</a></li>
            <li><a href="#compatibility" className="transition-colors hover:text-white">Compatibility guide</a></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Get started</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li><Link to="/login?role=member&register=1" className="transition-colors hover:text-white">Join as a donor</Link></li>
            <li><Link to="/login?role=hospital" className="transition-colors hover:text-white">Hospital sign in</Link></li>
            <li><Link to="/hospital/register" className="transition-colors hover:text-white">Register a hospital</Link></li>
            <li><Link to="/login" className="transition-colors hover:text-white">Member sign in</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Contact & policies</h2>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            For help with an active request, contact your hospital. For account support, contact your LIFE DROP administrator.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a href="#privacy" className="text-rose-200 underline decoration-rose-200/30 underline-offset-4 hover:text-white">Privacy</a>
            <a href="#terms" className="text-rose-200 underline decoration-rose-200/30 underline-offset-4 hover:text-white">Terms</a>
            <a href="#top" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">Back to top <ArrowUpRight size={13} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© {copyrightYear} LIFE DROP. A platform for connection, not clinical advice.</span>
          <span>Donor matching is preliminary; clinical eligibility is confirmed by hospital professionals.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
