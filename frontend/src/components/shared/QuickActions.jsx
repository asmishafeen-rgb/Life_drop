import {
  ArrowUpRight,
  Building2,
  CirclePlus,
  Droplet,
  Search,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const actions = [
  {
    icon: Search,
    title: 'Find blood',
    detail: 'For verified hospital teams',
    to: '/login?role=hospital',
    color: 'bg-rose-50 text-rose-700',
  },
  {
    icon: Droplet,
    title: 'Donate blood',
    detail: 'Create a member profile',
    to: '/login?role=member&register=1',
    color: 'bg-red-50 text-red-700',
  },
  {
    icon: CirclePlus,
    title: 'Emergency request',
    detail: 'Open the hospital portal',
    to: '/login?role=hospital',
    color: 'bg-orange-50 text-orange-700',
  },
  {
    icon: Building2,
    title: 'Find hospitals',
    detail: 'View directory availability',
    href: '#nearby-hospitals',
    color: 'bg-violet-50 text-violet-700',
  },
]

function QuickActions() {
  return (
    <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-5 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-[0_22px_70px_-42px_rgba(94,16,42,.35)] sm:grid-cols-2 lg:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon
          const content = (
            <>
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${action.color}`}>
                <Icon size={21} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{action.title}</span>
                <span className="mt-1 block text-xs text-slate-500">{action.detail}</span>
              </span>
              <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose-700" />
            </>
          )
          const className = 'group flex min-h-24 items-center gap-3 border-b border-rose-50 p-4 text-left transition-colors hover:bg-rose-50/60 sm:p-5 lg:border-b-0 lg:border-r lg:last:border-r-0'

          return action.to ? (
            <Link key={action.title} to={action.to} className={className}>{content}</Link>
          ) : (
            <a key={action.title} href={action.href} className={className}>{content}</a>
          )
        })}
      </div>
    </section>
  )
}

export default QuickActions
