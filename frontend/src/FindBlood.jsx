import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Clock3, Droplet, PlusCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from './api.js'
import BloodRequestForm from './BloodRequestForm.jsx'
import DonorResults from './DonorResults.jsx'

function FindBlood() {
  const [hospital, setHospital] = useState(null)
  const [requests, setRequests] = useState([])
  const [activeRequest, setActiveRequest] = useState(null)
  const [donors, setDonors] = useState([])
  const [matchesLoaded, setMatchesLoaded] = useState(false)
  const [locationMode, setLocationMode] = useState('locality')
  const [sentDonorIds, setSentDonorIds] = useState([])
  const [sendingDonorId, setSendingDonorId] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const loadRequests = useCallback(async () => {
    const { data } = await api.get('/blood-requests')
    setRequests(data.requests)
  }, [])

  useEffect(() => {
    let active = true

    async function loadPage() {
      try {
        const { data } = await api.get('/auth/hospital/me')
        if (!active) return
        setHospital(data.hospital)
        if (data.hospital.verificationStatus === 'approved') {
          const history = await api.get('/blood-requests')
          if (active) setRequests(history.data.requests)
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error.response?.status === 401
              ? 'Sign in with a hospital account to continue.'
              : error.response?.data?.message ||
                  'Unable to load hospital request history.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadPage()
    return () => {
      active = false
    }
  }, [])

  async function handleCreateRequest(requestData) {
    setIsSubmitting(true)
    setErrorMessage('')
    setSuccessMessage('')
    setActiveRequest(null)
    setDonors([])
    setMatchesLoaded(false)
    setSentDonorIds([])

    let createdRequest
    try {
      const created = await api.post('/blood-requests', requestData)
      createdRequest = created.data.request
      setActiveRequest(createdRequest)
      setSuccessMessage('Blood request created. Searching verified donor profiles…')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to create the blood request.',
      )
      setIsSubmitting(false)
      return
    }

    try {
      const matches = await api.get(
        `/blood-requests/${createdRequest.id}/matches?radiusKm=${requestData.searchRadiusKm}`,
      )
      setDonors(matches.data.potentialDonors)
      setLocationMode(matches.data.locationMode)
      setMatchesLoaded(true)
      setSuccessMessage('Request created and matching search completed.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'The request was created, but donor matches could not be loaded.',
      )
    }

    try {
      await loadRequests()
    } catch (error) {
      setErrorMessage((current) => [
        current,
        error.response?.data?.message || 'Request history could not be refreshed.',
      ].filter(Boolean).join(' '))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSendRequest(donor) {
    if (!activeRequest) return

    setSendingDonorId(donor.donorId)
    setErrorMessage('')
    setSuccessMessage('')
    try {
      await api.post(
        `/blood-requests/${activeRequest.id}/donor-requests`,
        {
          donorId: donor.donorId,
          medicalEligibilityConfirmed: true,
        },
      )
      setSentDonorIds((current) => [...current, donor.donorId])
      setSuccessMessage(`Invitation recorded for donor ${donor.donorId}. Donor notification delivery is not configured yet.`)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to send donor request.')
      setSendingDonorId('')
      return
    }

    try {
      await loadRequests()
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Invitation was recorded, but request history could not be refreshed.',
      )
    } finally {
      setSendingDonorId('')
    }
  }

  async function handleCancelRequest(requestId) {
    setErrorMessage('')
    try {
      await api.patch(`/blood-requests/${requestId}/cancel`)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to cancel the blood request.')
      return
    }

    try {
      await loadRequests()
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Request was cancelled, but request history could not be refreshed.',
      )
    }
  }

  if (isLoading) {
    return <main className="grid min-h-screen place-items-center text-slate-500">Loading Find Blood…</main>
  }

  if (!hospital || hospital.verificationStatus !== 'approved') {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <section className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <Droplet className="mx-auto text-red-700" size={34} />
          <h1 className="mt-4 text-2xl font-bold">Verified hospital access required</h1>
          <p className="mt-2 leading-6 text-slate-500">
            {hospital
              ? 'Your hospital application must be approved before creating a blood request.'
              : errorMessage}
          </p>
          <Link to={hospital ? '/hospital' : '/login'} className="mt-6 inline-flex rounded-lg bg-red-700 px-5 py-3 font-semibold text-white">
            {hospital ? 'View hospital status' : 'Sign in'}
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/hospital" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700">
            <ArrowLeft size={17} />
            Hospital portal
          </Link>
          <span className="text-sm font-bold text-red-700">{hospital.hospitalName}</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-red-700">Hospital portal</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900 md:text-4xl">Find blood and nearby donors</h1>
          <p className="mt-3 max-w-3xl leading-7 text-slate-500">
            Create a request to search verified, consented donor profiles. Patient details stay within your hospital account.
          </p>
        </div>

        {errorMessage && (
          <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>
        )}
        {successMessage && (
          <p role="status" className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{successMessage}</p>
        )}

        <BloodRequestForm
          hospital={hospital}
          onSubmit={handleCreateRequest}
          isSubmitting={isSubmitting}
          errorMessage=""
        />

        {activeRequest && matchesLoaded && (
          <DonorResults
            donors={donors}
            locationMode={locationMode}
            request={activeRequest}
            sentDonorIds={sentDonorIds}
            sendingDonorId={sendingDonorId}
            onSendRequest={handleSendRequest}
          />
        )}

        <section className="mt-12">
          <div className="flex items-center gap-3">
            <Clock3 size={21} className="text-red-700" />
            <div>
              <h2 className="text-xl font-bold">Request history</h2>
              <p className="mt-1 text-sm text-slate-500">Status and donor invitations for this hospital.</p>
            </div>
          </div>

          {requests.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <PlusCircle className="mx-auto text-slate-400" size={28} />
              <p className="mt-3 font-medium text-slate-700">No blood requests yet</p>
              <p className="mt-1 text-sm text-slate-500">Your submitted requests will be listed here.</p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Request</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Required</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Invitations recorded</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((request) => (
                    <tr key={request.id} className="align-top">
                      <td className="whitespace-nowrap px-4 py-4 font-semibold">{request.bloodGroup} · {request.component.replace('_', ' ')}</td>
                      <td className="px-4 py-4">{request.patientName}<span className="block text-xs text-slate-500">Age {request.patientAge}</span></td>
                      <td className="whitespace-nowrap px-4 py-4">{new Date(request.requiredAt).toLocaleString()}</td>
                      <td className="px-4 py-4 capitalize">{request.urgency}</td>
                      <td className="px-4 py-4">{request.donorRequests.length} recorded</td>
                      <td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize">{request.status.replace('_', ' ')}</span></td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {['open', 'partially_fulfilled'].includes(request.status) && (
                          <button onClick={() => handleCancelRequest(request.id)} className="text-xs font-semibold text-red-700 hover:underline">Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default FindBlood
