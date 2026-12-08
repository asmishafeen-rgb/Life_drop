import { useState } from 'react'
import { ArrowLeft, Droplet, LockKeyhole, Mail, Phone } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, setAccessToken } from './api.js'

function Login({ onLogin }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const requestedRole = searchParams.get('role')
  const initialRole = ['admin', 'member', 'hospital'].includes(requestedRole)
    ? requestedRole
    : 'member'
  const [role, setRole] = useState(initialRole)
  const [isRegistering, setIsRegistering] = useState(
    initialRole === 'member' && searchParams.get('register') === '1',
  )
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [memberType, setMemberType] = useState('donor')
  const [bloodGroup, setBloodGroup] = useState('')
  const [city, setCity] = useState('')
  const [locality, setLocality] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const endpoint = isRegistering
        ? '/auth/member/register'
        : `/auth/${role}/login`
      const payload = isRegistering
        ? { name, email, password, phone, memberType, bloodGroup, city, locality }
        : { email, password }
      const { data } = await api.post(endpoint, payload)
      setAccessToken(data.accessToken)
      onLogin(data.accessToken)
      navigate(role === 'admin' ? '/admin' : role === 'hospital' ? '/hospital' : '/member')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          (error.request
            ? 'Cannot connect to LIFE DROP. Make sure the backend server is running, then try again.'
            : 'Unable to sign in. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-red-950 via-red-900 to-red-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <Droplet size={24} fill="currentColor" />
          LIFE DROP
        </Link>
        <div className="relative max-w-xl">
          <p className="font-semibold uppercase tracking-widest text-red-200">
            {role === 'admin' ? 'Admin portal' : `${role} portal`}
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-tight">
            Helping every drop reach the right place.
          </h1>
          <p className="mt-5 text-lg leading-8 text-red-100">
            Manage the LIFE DROP network securely from one place.
          </p>
        </div>
        <p className="text-sm text-red-200">Secure access for LIFE DROP portal accounts.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-400">
            <ArrowLeft size={16} />
            Back to home
          </Link>
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2 font-bold text-red-400">
              <Droplet size={22} fill="currentColor" />
              LIFE DROP
            </div>
          </div>
          <h2 className="text-3xl font-bold text-slate-900">
            {isRegistering ? 'Create member account' : `${role[0].toUpperCase()}${role.slice(1)} sign in`}
          </h2>
          <p className="mt-2 text-slate-500">
            {isRegistering
              ? 'Create an account to access member tools.'
              : `Use your ${role} account to continue.`}
          </p>

          <label className="mt-6 block text-sm font-semibold text-slate-700">
            Account type
          </label>
          <div className="mt-2 grid grid-cols-3 rounded-lg bg-slate-100 p-1">
            {['admin', 'member', 'hospital'].map((accountRole) => (
              <button
                key={accountRole}
                type="button"
                onClick={() => {
                  setRole(accountRole)
                  setIsRegistering(false)
                  setErrorMessage('')
                }}
                className={`rounded-md px-3 py-2 text-sm font-semibold capitalize ${
                  role === accountRole
                    ? 'bg-white text-red-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {accountRole}
              </button>
            ))}
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {isRegistering && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  placeholder="Your name"
                />
              </label>
            )}
            {isRegistering && (
              <>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">How would you like to use LIFE DROP?</span>
                  <select
                    value={memberType}
                    onChange={(event) => setMemberType(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="donor">I want to donate blood</option>
                    <option value="recipient">I am looking for blood</option>
                    <option value="both">Both</option>
                  </select>
                  <span className="mt-1 block text-xs text-slate-500">This preference is saved to your profile; it does not register or medically verify you as a donor.</span>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">Blood group <span className="font-normal text-slate-400">(optional)</span></span>
                  <select
                    value={bloodGroup}
                    onChange={(event) => setBloodGroup(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="">Select blood group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">Phone number <span className="font-normal text-slate-400">(optional)</span></span>
                  <span className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-100">
                    <Phone size={18} className="text-slate-400" />
                    <input
                      type="tel"
                      autoComplete="tel"
                      minLength={7}
                      maxLength={20}
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="w-full py-3 outline-none"
                      placeholder="Your phone number"
                    />
                  </span>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-700">City <span className="font-normal text-slate-400">(optional)</span></span>
                    <input
                      type="text"
                      maxLength={100}
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      placeholder="Your city"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-700">Locality <span className="font-normal text-slate-400">(optional)</span></span>
                    <input
                      type="text"
                      maxLength={100}
                      value={locality}
                      onChange={(event) => setLocality(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                      placeholder="Your locality"
                    />
                  </label>
                </div>
              </>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span>
              <span className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-100">
                <Mail size={18} className="text-slate-400" />
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full py-3 outline-none"
                  placeholder="admin@example.com"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
              <span className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-red-600 focus-within:ring-2 focus-within:ring-red-100">
                <LockKeyhole size={18} className="text-slate-400" />
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full py-3 outline-none"
                  placeholder="Enter your password"
                />
              </span>
            </label>

            {errorMessage && (
              <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? isRegistering ? 'Creating account…' : 'Signing in…'
                : isRegistering ? 'Create member account' : 'Sign in securely'}
            </button>
          </form>

          {role === 'member' && (
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering)
                setErrorMessage('')
              }}
              className="mt-5 w-full text-sm font-semibold text-red-700 hover:text-red-800"
            >
              {isRegistering ? 'Already a member? Sign in' : 'Need an account? Register as a member'}
            </button>
          )}
          {role === 'hospital' && (
            <p className="mt-5 text-center text-sm text-slate-500">
              New hospital? <Link to="/hospital/register" className="font-semibold text-red-700">Register your hospital</Link>
            </p>
          )}

          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Do not include medical or sensitive details in task summaries. MFA will be added in a later project phase.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
