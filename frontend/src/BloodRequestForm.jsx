import { lazy, Suspense, useState } from 'react'
import { AlertCircle, Clock3, Droplet, Hospital } from 'lucide-react'

const LocationSelector = lazy(() => import('./LocationSelector.jsx'))

function toLocalDateTime(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}

function BloodRequestForm({ hospital, onSubmit, isSubmitting, errorMessage }) {
  const [form, setForm] = useState(() => {
    const now = new Date()
    return {
      bloodGroup: 'O+',
      component: 'red_cells',
      unitsRequired: '1',
      urgency: 'urgent',
      requiredAt: toLocalDateTime(new Date(now.getTime() + 60 * 60 * 1000)),
      patientName: '',
      patientAge: '',
      medicalCondition: '',
      additionalInstructions: '',
      searchCity: hospital.city || '',
      searchLocality: hospital.locality || '',
      searchPostalCode: hospital.postalCode || '',
    }
  })
  const [minimumRequiredAt, setMinimumRequiredAt] = useState(() =>
    toLocalDateTime(new Date()),
  )
  const [locationOptions, setLocationOptions] = useState({
    searchLocation: null,
    locationConsent: false,
    searchRadiusKm: 25,
  })

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({
      ...form,
      unitsRequired: Number(form.unitsRequired),
      patientAge: Number(form.patientAge),
      requiredAt: new Date(form.requiredAt).toISOString(),
      ...locationOptions,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-700">
            <Droplet size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Blood requirement</h2>
            <p className="text-sm text-slate-500">Enter the required component and urgency.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">
            Patient blood group
            <select name="bloodGroup" value={form.bloodGroup} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-red-600">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
            </select>
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Blood component
            <select name="component" value={form.component} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-red-600">
              <option value="whole_blood">Whole blood</option>
              <option value="red_cells">Red cells</option>
              <option value="plasma">Plasma</option>
              <option value="platelets">Platelets</option>
            </select>
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Units required
            <input name="unitsRequired" type="number" min="1" max="100" required value={form.unitsRequired} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Urgency
            <select name="urgency" value={form.urgency} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-red-600">
              <option value="routine">Routine</option>
              <option value="urgent">Urgent</option>
              <option value="emergency">Emergency</option>
            </select>
          </label>

          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Required date and time
            <span className="mt-2 flex items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-red-600">
              <Clock3 size={17} className="shrink-0 text-slate-400" />
              <input name="requiredAt" type="datetime-local" required min={minimumRequiredAt} value={form.requiredAt} onFocus={() => setMinimumRequiredAt(toLocalDateTime(new Date()))} onChange={updateField} className="w-full bg-transparent py-3 font-normal outline-none" />
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-bold">Patient details</h2>
        <p className="mt-1 text-sm text-slate-500">Visible only to this hospital. Patient details are never sent to donors.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Patient name
            <input name="patientName" required minLength="2" maxLength="100" value={form.patientName} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Patient age
            <input name="patientAge" type="number" required min="0" max="120" value={form.patientAge} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Medical condition <span className="font-normal text-slate-400">(optional)</span>
            <textarea name="medicalCondition" maxLength="500" rows="2" value={form.medicalCondition} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex items-center gap-3">
          <Hospital className="text-red-700" size={22} />
          <div>
            <h2 className="text-lg font-bold">Hospital and search area</h2>
            <p className="text-sm text-slate-500">Hospital contact details come from your verified account.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Hospital name
            <input readOnly value={hospital.hospitalName} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-normal text-slate-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Hospital contact number
            <input readOnly value={hospital.phone} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-normal text-slate-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Hospital address
            <input readOnly value={hospital.address} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-normal text-slate-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            City
            <input name="searchCity" required maxLength="100" value={form.searchCity} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Locality
            <input name="searchLocality" required maxLength="100" value={form.searchLocality} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            PIN code
            <input name="searchPostalCode" maxLength="12" value={form.searchPostalCode} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Additional instructions <span className="font-normal text-slate-400">(optional)</span>
            <textarea name="additionalInstructions" maxLength="1000" rows="3" value={form.additionalInstructions} onChange={updateField} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none focus:border-red-600" />
          </label>
          <div className="sm:col-span-2">
            <Suspense fallback={<p className="text-sm text-slate-500">Loading location tools…</p>}>
              <LocationSelector onChange={setLocationOptions} />
            </Suspense>
          </div>
        </div>
      </section>

      <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        Donor matches are potential candidates only. A hospital professional must confirm compatibility and clinical eligibility before sending any donor request.
      </p>

      {errorMessage && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>
      )}

      <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-red-700 px-5 py-4 font-semibold text-white shadow-sm hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? 'Creating request and finding donors…' : 'Find compatible donors'}
      </button>
    </form>
  )
}

export default BloodRequestForm
