import { useState } from 'react'
import { ArrowUpRight, Droplet, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'

const navigation = [
  { label: 'Availability', href: '#availability' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Hospitals', href: '#nearby-hospitals' },
  { label: 'About', href: '#about' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-[1000] border-b border-rose-100/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8" aria-label="Main navigation">
        <Link to="/" onClick={closeMenu} className="group flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-lg shadow-rose-200 transition-transform group-hover:-rotate-6">
            <Droplet size={21} fill="currentColor" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-950">
            LIFE<span className="text-rose-700">DROP</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-medium text-slate-600 transition-colors hover:text-rose-700">
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-800">
            Sign in
          </Link>
          <Link to="/login?role=member&register=1" className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-300/40 transition-all hover:-translate-y-0.5 hover:bg-rose-800">
            Become a donor <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-rose-100 bg-white px-5 py-4 shadow-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-rose-50">
                {item.label}
              </a>
            ))}
            <Link to="/login" onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-rose-50">
              Sign in
            </Link>
            <Link to="/login?role=member&register=1" onClick={closeMenu} className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white">
              Become a donor <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
