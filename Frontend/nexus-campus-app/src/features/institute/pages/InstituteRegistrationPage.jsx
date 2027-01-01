import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../../auth/services/authApi.js'
import { workspaceStyles } from '../../../shared/theme.js'

const fields = [
  { name: 'instituteName', label: 'Institute name', required: true },
  { name: 'contactName', label: 'Contact person', required: true },
  { name: 'email', label: 'Contact email', required: true, type: 'email' },
  { name: 'phone', label: 'Phone', required: true, type: 'tel' },
  { name: 'city', label: 'City' },
  { name: 'country', label: 'Country' },
  { name: 'website', label: 'Website', type: 'url' },
]

export default function InstituteRegistrationPage() {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const form = event.currentTarget
    const formData = new FormData(event.currentTarget)
    const application = Object.fromEntries(formData.entries())
    try {
      await apiRequest('/api/institute/registration-requests', {
        method: 'POST',
        body: JSON.stringify(application),
      })
      form.reset()
      setIsSubmitted(true)
      setError('')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className={`min-h-screen px-5 py-12 ${workspaceStyles.page}`}>
      <div className="mx-auto max-w-3xl">
        <Link to="/" className={`text-sm font-semibold ${workspaceStyles.textAccent} hover:underline`}>
          Back to Nexus Campus
        </Link>
        <section className={`mt-6 rounded-3xl p-7 shadow-xl shadow-foreground/10 sm:p-10 ${workspaceStyles.surface}`}>
          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${workspaceStyles.textMuted}`}>Institute access</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold">Request an institute portal</h1>
          <p className={`mt-3 max-w-2xl text-sm leading-6 ${workspaceStyles.textBody}`}>
            Submit your institute details for review. A super administrator must approve the request before credentials are issued.
          </p>
          <p className={`mt-2 text-sm ${workspaceStyles.textMuted}`}>
            Approved institutes sign in using the unique link and credentials provided by the super administrator.
          </p>

          {isSubmitted ? (
            <p role="status" className="mt-7 rounded-xl border border-emerald-700/20 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
              Your application is in review. The contact email you provided will be used for the initial institute administrator account if approved.
            </p>
          ) : (
            <form className="mt-7 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
              {fields.map(({ name, label, required, type = 'text' }) => (
                <label key={name} className="block text-sm font-medium">
                  {label}
                  <input
                    className={workspaceStyles.input}
                    name={name}
                    type={type}
                    required={required}
                    maxLength={name === 'website' ? 240 : 160}
                    autoComplete={name === 'email' ? 'email' : name === 'contactName' ? 'name' : 'off'}
                  />
                </label>
              ))}
              <label className="block text-sm font-medium sm:col-span-2">
                Additional details
                <textarea className={workspaceStyles.input} name="notes" maxLength={1000} rows="3" />
              </label>
              {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 sm:col-span-2 sm:justify-self-start ${workspaceStyles.primaryButton}`}
              >
                {isSubmitting ? 'Submitting…' : 'Submit application'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  )
}
