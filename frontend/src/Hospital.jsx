import { useEffect, useState } from 'react'
import { Building2, Clock3, Droplet, LogOut, ShieldCheck, XCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAccessToken } from './api.js'

const statusDetails = {
  pending: {
    title: 'Application under review',
    description: 'An administrator will review your hospital details and verification document.',
    icon: Clock3,
    styles: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  approved: {
    title: 'Hospital verified',
    description: 'Your hospital account is verified. You can now submit blood requests and match potential donors.',
    icon: ShieldCheck,
    styles: 'bg-green-50 text-green-800 border-green-200',
  },
  rejected: {
    title: 'More information required',
    description: 'Review the administrator note and contact support to update your application.',
    icon: XCircle,
    styles: 'bg-red-50 text-red-800 border-red-200',
  },
}

function Hospital({ onTokenRefresh }) {
  const navigate = useNavigate()
  const [hospital, setHospital] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    api.get('/auth/hospital/me')
      .then(({ data }) => {
        if (active) setHospital(data.hospital)
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error.response?.data?.message || 'Sign in to view this hospital account.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleLogout() {
    try {
      await api.post('/auth/hospital/logout')
    } finally {
      setAccessToken(null)
      onTokenRefresh('')
      navigate('/login')
    }
  }

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center text-slate-500">Loading hospital portal…</main>
  }

  if (!hospital) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Building2 className="mx-auto text-red-700" size={36} />
          <h1 className="mt-4 text-2xl font-bold">Hospital access required</h1>
          <p className="mt-2 text-slate-500">{errorMessage}</p>
          <Link to="/login" className="mt-6 inline-block rounded-lg bg-red-700 px-5 py-3 font-semibold text-white">Go to sign in</Link>
        </div>
      </main>
    )
  }

  const status = statusDetails[hospital.verificationStatus] || statusDetails.pending
  const StatusIcon = status.icon

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-red-700">
            <Building2 size={21} />
            LIFE DROP / HOSPITAL
          </Link>
          <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-sm font-semibold text-red-700">HOSPITAL PORTAL</p>
        <h1 className="mt-1 text-3xl font-bold">{hospital.hospitalName}</h1>
        <p className="mt-2 text-slate-500">{hospital.address}, {hospital.locality}</p>

        <section className={`mt-8 rounded-2xl border p-6 md:p-8 ${status.styles}`}>
          <div className="flex items-start gap-4">
            <StatusIcon className="mt-1 shrink-0" size={25} />
            <div>
              <h2 className="text-xl font-bold">{status.title}</h2>
              <p className="mt-2 leading-7">{status.description}</p>
              {hospital.verificationNote && (
                <p className="mt-4 rounded-lg bg-white/70 p-4 text-sm">
                  <strong>Administrator note:</strong> {hospital.verificationNote}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold">Registration details</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Authorized contact</dt><dd className="mt-1 font-medium">{hospital.contactName}</dd></div>
            <div><dt className="text-slate-500">Email</dt><dd className="mt-1 font-medium">{hospital.email}</dd></div>
            <div><dt className="text-slate-500">Phone</dt><dd className="mt-1 font-medium">{hospital.phone}</dd></div>
            <div><dt className="text-slate-500">License</dt><dd className="mt-1 font-medium">{hospital.licenseNumber}</dd></div>
            <div><dt className="text-slate-500">City / PIN code</dt><dd className="mt-1 font-medium">{hospital.city || 'Not provided'} / {hospital.postalCode || 'Not provided'}</dd></div>
          </dl>
        </section>

        {hospital.verificationStatus === 'approved' && (
          <Link to="/find-blood" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">
            <Droplet size={18} />
            Create a blood request
          </Link>
        )}
      </div>
    </main>
  )
}

export default Hospital
