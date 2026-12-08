import { useEffect, useState } from 'react'
import {
  Building2,
  Droplet,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAccessToken } from './api.js'
import HospitalApprovals from './HospitalApprovals.jsx'
import AdminWorkspace from './AdminWorkspace.jsx'
import TaskSummarizer from './TaskSummarizer.jsx'

const upcomingSections = [
  { label: 'Donors', icon: Users },
  { label: 'Blood requests', icon: HeartPulse },
]

function Admin({ accessToken, onTokenRefresh }) {
  const navigate = useNavigate()
  const [admin, setAdmin] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadAdmin() {
      try {
        let token = accessToken
        let profile

        if (token) {
          try {
            profile = await api.get('/auth/admin/me', {
              headers: { Authorization: `Bearer ${token}` },
            })
          } catch (error) {
            if (error.response?.status !== 401) throw error
            token = ''
          }
        }

        if (!token) {
          const refreshed = await api.post('/auth/admin/refresh')
          token = refreshed.data.accessToken
          setAccessToken(token)
          onTokenRefresh(token)
          profile = await api.get('/auth/admin/me', {
            headers: { Authorization: `Bearer ${token}` },
          })
        }

        if (isActive) setAdmin(profile.data.admin)
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error.response?.data?.message || 'Your session has expired. Sign in again.',
          )
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadAdmin()
    return () => {
      isActive = false
    }
  }, [accessToken, onTokenRefresh])

  async function handleLogout() {
    try {
      await api.post(
        '/auth/admin/logout',
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
    } finally {
      setAccessToken(null)
      onTokenRefresh('')
      navigate('/login')
    }
  }

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center text-slate-500">Loading admin portal…</main>
  }

  if (!admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto text-red-700" size={36} />
          <h1 className="mt-4 text-2xl font-bold">Admin access required</h1>
          <p className="mt-2 text-slate-500">{errorMessage}</p>
          <Link to="/login" className="mt-6 inline-block rounded-lg bg-red-700 px-5 py-3 font-semibold text-white">
            Go to sign in
          </Link>
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="flex w-full flex-col bg-slate-950 text-white md:min-h-screen md:w-64">
        <Link to="/" className="flex items-center gap-2 border-b border-white/10 px-6 py-5 text-lg font-bold">
          <Droplet size={22} fill="#b91c1c" stroke="#b91c1c" />
          LIFE DROP
        </Link>
        <nav className="flex-1 space-y-1 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-red-700 px-4 py-3 text-sm font-semibold">
            <LayoutDashboard size={18} />
            Dashboard
          </div>
          <a href="#hospital-verifications" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-200 hover:bg-white/10">
            <Building2 size={18} />
            Hospitals
          </a>
          <a href="#workspace-activity" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-200 hover:bg-white/10">
            <Users size={18} />
            Workspace
          </a>
          {upcomingSections.map(({ label, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-400" aria-disabled="true">
              <Icon size={18} />
              {label}
              <span className="ml-auto text-[10px] uppercase tracking-wide">Soon</span>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white">
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-red-700">ADMIN PORTAL</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-red-50 font-bold text-red-700">
              {admin.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold text-slate-900">{admin.name}</div>
              <div className="text-xs text-slate-500">{admin.email}</div>
            </div>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-red-100 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-700">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Welcome, {admin.name}</h2>
              <p className="mt-1 text-slate-500">
                Review hospital applications and manage the LIFE DROP network. Other modules will be enabled as they are built.
              </p>
            </div>
          </div>
        </section>

        <AdminWorkspace admin={admin} accessToken={accessToken} />

        <div className="mt-8">
          <TaskSummarizer />
        </div>

        <HospitalApprovals />

        <section className="mt-8">
          <div>
            <h2 className="text-lg font-bold">Management modules</h2>
            <p className="mt-1 text-sm text-slate-500">Available modules will be enabled as they are built.</p>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {upcomingSections.map(({ label, icon: Icon }) => (
              <article key={label} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <Icon className="text-red-700" size={22} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">In development</span>
                </div>
                <h3 className="mt-5 font-semibold">{label}</h3>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default Admin
