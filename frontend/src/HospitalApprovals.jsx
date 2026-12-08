import { useCallback, useEffect, useState } from 'react'
import { Check, Download, RefreshCw, X } from 'lucide-react'
import { api } from './api.js'

function HospitalApprovals() {
  const [hospitals, setHospitals] = useState([])
  const [notes, setNotes] = useState({})
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const loadHospitals = useCallback(async () => {
    setErrorMessage('')
    try {
      const { data } = await api.get('/admin/hospitals?verificationStatus=pending')
      setHospitals(data.hospitals)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to load hospital applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHospitals()
  }, [loadHospitals])

  async function downloadDocument(hospital) {
    setBusyId(hospital._id)
    setErrorMessage('')
    try {
      const { data } = await api.get(
        `/admin/hospitals/${hospital._id}/document`,
        { responseType: 'blob' },
      )
      const downloadUrl = URL.createObjectURL(data)
      const anchor = document.createElement('a')
      anchor.href = downloadUrl
      anchor.download = 'hospital-verification-document'
      anchor.click()
      URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to download verification document.')
    } finally {
      setBusyId('')
    }
  }

  async function reviewHospital(hospital, verificationStatus) {
    const verificationNote = notes[hospital._id]?.trim() || ''
    if (verificationStatus === 'rejected' && verificationNote.length < 5) {
      setErrorMessage('Add a rejection note of at least five characters.')
      return
    }

    setBusyId(hospital._id)
    setErrorMessage('')
    try {
      await api.patch(`/admin/hospitals/${hospital._id}/verification`, {
        verificationStatus,
        verificationNote,
      })
      setHospitals((current) => current.filter((item) => item._id !== hospital._id))
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to update verification status.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <section id="hospital-verifications" className="mt-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold">Hospital verification queue</h2>
          <p className="mt-1 text-sm text-slate-500">Review submitted registration details and documents.</p>
        </div>
        <button onClick={loadHospitals} className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:self-auto">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>
      )}

      {loading ? (
        <p className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-slate-500">Loading applications…</p>
      ) : hospitals.length === 0 ? (
        <p className="mt-5 rounded-xl border border-slate-200 bg-white p-6 text-slate-500">No hospital applications are pending review.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {hospitals.map((hospital) => (
            <article key={hospital._id} className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <h3 className="text-lg font-bold">{hospital.hospitalName}</h3>
                  <p className="mt-1 text-sm text-slate-500">{hospital.locality} · {hospital.address}</p>
                </div>
                <button
                  onClick={() => downloadDocument(hospital)}
                  disabled={busyId === hospital._id}
                  className="inline-flex h-fit items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                >
                  <Download size={16} />
                  View document
                </button>
              </div>

              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div><dt className="text-slate-500">Contact</dt><dd className="mt-1 font-medium">{hospital.contactName}</dd></div>
                <div><dt className="text-slate-500">Email / phone</dt><dd className="mt-1 font-medium">{hospital.email} · {hospital.phone}</dd></div>
                <div><dt className="text-slate-500">License number</dt><dd className="mt-1 font-medium">{hospital.licenseNumber}</dd></div>
              </dl>

              <label className="mt-5 block">
                <span className="mb-2 block text-xs font-semibold text-slate-600">Review note (required when rejecting)</span>
                <input
                  value={notes[hospital._id] || ''}
                  onChange={(event) => setNotes((current) => ({ ...current, [hospital._id]: event.target.value }))}
                  maxLength={500}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-red-600"
                  placeholder="Reason or next steps for the hospital"
                />
              </label>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => reviewHospital(hospital, 'approved')}
                  disabled={busyId === hospital._id}
                  className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  <Check size={16} />
                  Approve
                </button>
                <button
                  onClick={() => reviewHospital(hospital, 'rejected')}
                  disabled={busyId === hospital._id}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={16} />
                  Reject application
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default HospitalApprovals
