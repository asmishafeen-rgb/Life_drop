import { useState } from 'react'
import { ArrowLeft, Building2, FileUp } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setAccessToken } from './api.js'

function HospitalRegistration({ onLogin }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    hospitalName: '',
    contactName: '',
    email: '',
    password: '',
    phone: '',
    locality: '',
    city: '',
    postalCode: '',
    address: '',
    licenseNumber: '',
  })
  const [document, setDocument] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const payload = new FormData()
      Object.entries(form).forEach(([key, value]) => payload.append(key, value))
      payload.append('verificationDocument', document)

      const { data } = await api.post('/auth/hospital/register', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setAccessToken(data.accessToken)
      onLogin(data.accessToken)
      navigate('/hospital')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Unable to submit hospital registration.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const textFields = [
    { name: 'hospitalName', label: 'Hospital name', type: 'text' },
    { name: 'contactName', label: 'Authorized contact name', type: 'text' },
    { name: 'email', label: 'Account email', type: 'email' },
    { name: 'password', label: 'Password (12+ characters)', type: 'password' },
    { name: 'phone', label: 'Contact phone', type: 'tel' },
    { name: 'locality', label: 'Locality', type: 'text' },
    { name: 'city', label: 'City', type: 'text' },
    { name: 'postalCode', label: 'PIN / postal code', type: 'text' },
    { name: 'address', label: 'Hospital address', type: 'text' },
    { name: 'licenseNumber', label: 'Hospital license number', type: 'text' },
  ]

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-700">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-9">
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700">
              <Building2 size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-red-700">Hospital portal</p>
              <h1 className="mt-1 text-2xl font-bold md:text-3xl">Hospital registration</h1>
              <p className="mt-2 leading-6 text-slate-500">
                Submit your hospital details and license document. An administrator must review the application before approval.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-8">
            <div className="grid gap-5 md:grid-cols-2">
              {textFields.map((field) => (
                <label key={field.name} className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">{field.label}</span>
                  <input
                    name={field.name}
                    type={field.type}
                    required
                    minLength={field.name === 'password' ? 12 : undefined}
                    maxLength={field.name === 'password' ? 128 : undefined}
                    autoComplete={field.name === 'password' ? 'new-password' : undefined}
                    value={form[field.name]}
                    onChange={updateField}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </label>
              ))}
            </div>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Verification document</span>
              <span className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 hover:border-red-400">
                <FileUp className="shrink-0 text-red-700" size={22} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-800">
                    {document?.name || 'Choose a PDF, JPEG, or PNG'}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">Maximum file size: 5 MB</span>
                </span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  required
                  className="sr-only"
                  onChange={(event) => setDocument(event.target.files?.[0] || null)}
                />
              </span>
            </label>

            {errorMessage && (
              <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !document}
              className="mt-7 w-full rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting application…' : 'Submit for verification'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already registered? <Link to="/login" className="font-semibold text-red-700">Hospital sign in</Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default HospitalRegistration
