import { useEffect, useState } from 'react'
import { Droplet, Heart, LogOut, MapPin, Save, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAccessToken } from './api.js'
import TaskSummarizer from './TaskSummarizer.jsx'

function Member({ onTokenRefresh }) {
  const navigate = useNavigate()
  const [member, setMember] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let isActive = true

    api.get('/auth/member/me')
      .then(({ data }) => {
        if (isActive) setMember(data.member)
      })
      .catch((error) => {
        if (isActive) {
          setErrorMessage(
            error.response?.data?.message || 'Your session has expired. Sign in again.',
          )
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  async function handleLogout() {
    try {
      await api.post('/auth/member/logout')
    } finally {
      setAccessToken(null)
      onTokenRefresh('')
      navigate('/login')
    }
  }

  function updateField(event) {
    setMember((current) => ({ ...current, [event.target.name]: event.target.value }))
    setErrorMessage('')
    setSuccessMessage('')
  }

  async function handleProfileSave(event) {
    event.preventDefault()
    setIsSaving(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const { data } = await api.put('/auth/member/profile', {
        name: member.name,
        phone: member.phone,
        memberType: member.memberType,
        bloodGroup: member.bloodGroup,
        city: member.city,
        locality: member.locality,
      })
      setMember(data.member)
      setSuccessMessage('Your profile has been saved.')
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to save your profile. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center text-slate-500">Loading member portal…</main>
  }

  if (!member) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <UserRound className="mx-auto text-red-700" size={36} />
          <h1 className="mt-4 text-2xl font-bold">Member access required</h1>
          <p className="mt-2 text-slate-500">{errorMessage}</p>
          <Link to="/login" className="mt-6 inline-block rounded-lg bg-red-700 px-5 py-3 font-semibold text-white">
            Go to sign in
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-red-700">
            <Droplet size={22} fill="currentColor" />
            LIFE DROP
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">{member.name}</span>
            <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10">
        <p className="text-sm font-semibold text-red-700">MEMBER PORTAL</p>
        <h1 className="mt-1 text-3xl font-bold">Welcome, {member.name}</h1>
        <p className="mt-2 text-slate-500">Signed in as {member.email}</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,.8fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-700">
                <UserRound size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold">Your member profile</h2>
                <p className="mt-1 text-sm text-slate-500">Update your details and LIFE DROP preferences.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Full name
                  <input name="name" required minLength="2" maxLength="100" value={member.name || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Email address
                  <input readOnly value={member.email || ''} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-normal text-slate-500" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  How will you use LIFE DROP?
                  <select name="memberType" required value={member.memberType || 'donor'} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-red-600">
                    <option value="donor">I want to donate blood</option>
                    <option value="recipient">I am looking for blood</option>
                    <option value="both">Both</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Blood group <span className="font-normal text-slate-400">(optional)</span>
                  <select name="bloodGroup" value={member.bloodGroup || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-red-600">
                    <option value="">Not provided</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Phone number <span className="font-normal text-slate-400">(optional)</span>
                  <input name="phone" type="tel" minLength="7" maxLength="20" value={member.phone || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  City <span className="font-normal text-slate-400">(optional)</span>
                  <input name="city" maxLength="100" value={member.city || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
                </label>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Locality <span className="font-normal text-slate-400">(optional)</span>
                  <input name="locality" maxLength="100" value={member.locality || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
                </label>
              </div>

              {errorMessage && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>
              )}
              {successMessage && (
                <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{successMessage}</p>
              )}

              <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60">
                <Save size={17} />
                {isSaving ? 'Saving profile…' : 'Save profile'}
              </button>
            </form>
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-red-100 bg-red-50 p-6">
              <div className="flex items-center gap-2 font-semibold text-red-800">
                <Heart size={19} />
                Your preference
              </div>
              <p className="mt-3 text-sm leading-6 text-red-900">
                {member.memberType === 'recipient'
                  ? 'You are here to find blood support.'
                  : member.memberType === 'both'
                    ? 'You are interested in donating blood and finding blood support.'
                    : 'You are interested in donating blood.'}
              </p>
              <p className="mt-3 text-xs leading-5 text-red-800">
                This preference is not a donor registration or medical eligibility check. Donor verification is not currently available.
              </p>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <MapPin size={19} className="text-red-700" />
                Location
              </div>
              <p className="mt-3 text-sm text-slate-600">
                {[member.locality, member.city].filter(Boolean).join(', ') || 'Add your city and locality to your profile.'}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Your location is saved to your private member profile and is not shared as an exact donor location.
              </p>
            </section>
          </aside>
        </div>

        <div className="mt-8">
          <TaskSummarizer />
        </div>
      </div>
    </main>
  )
}

export default Member
