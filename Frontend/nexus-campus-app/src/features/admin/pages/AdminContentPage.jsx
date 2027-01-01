import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { validateSiteConfig } from '../../../config/siteConfigValidation.js'
import { defaultSiteConfig, mergeSiteConfig } from '../../../config/siteConfig.js'
import { useAuth } from '../../auth/context/useAuth.js'
import {
  PageLoadingPlaceholder,
  ViewTransition,
} from '../../../shared/components/layout/TransitionFeedback.jsx'
import { workspaceStyles } from '../../../shared/theme.js'

const editablePages = [
  { id: 'landing', label: 'Landing page' },
  { id: 'navigation', label: 'Navbar & footer' },
  { id: 'contact', label: 'Contact us' },
  { id: 'faq', label: 'FAQ' },
  { id: 'privacy', label: 'Privacy policy' },
]

const currentYear = new Date().getFullYear()
const fieldClasses = 'mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20'

function TextField({ label, value, onChange, multiline = false, maxLength }) {
  const Field = multiline ? 'textarea' : 'input'

  return (
    <label className="block text-sm font-medium text-foreground/80">
      {label}
      <Field
        className={`${fieldClasses} ${multiline ? 'min-h-28 resize-y' : ''}`}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

function PagePreview({ pageId, page }) {
  if (pageId === 'landing') {
    return (
      <aside className="rounded-2xl border border-border bg-background p-5 shadow-xl shadow-foreground/10 xl:sticky xl:top-5 xl:max-h-[calc(100vh-2.5rem)] xl:overflow-y-auto">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Landing page preview</p>
        <article className="mt-5 space-y-5 rounded-xl border border-border bg-soft p-5">
          <section>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{page.hero.eyebrow}</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">{page.hero.slides[0]?.title}</h2>
            <p className="mt-2 text-sm leading-6 text-foreground/80">{page.hero.slides[0]?.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{page.hero.primaryAction.label}</span>
              <span className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground/80">{page.hero.secondaryAction.label}</span>
            </div>
          </section>
          <section className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-primary">{page.about.eyebrow}</p>
            <h3 className="mt-1 font-bold text-foreground">{page.about.title}</h3>
            <p className="mt-2 text-sm text-foreground/80">{page.about.description}</p>
          </section>
          <section className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-primary">{page.features.eyebrow}</p>
            <h3 className="mt-1 font-bold text-foreground">{page.features.title}</h3>
            <p className="mt-2 text-sm text-foreground/80">{page.features.description}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {page.features.portals.map((portal) => (
                <div key={portal.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-semibold text-foreground">{portal.title}</p>
                  <p className="mt-1 text-xs text-muted">{portal.description}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-primary">{page.whyUs.eyebrow}</p>
            <h3 className="mt-1 font-bold text-foreground">{page.whyUs.title}</h3>
            <p className="mt-2 text-sm text-foreground/80">{page.whyUs.description}</p>
          </section>
          <section className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-primary">{page.payment.eyebrow}</p>
            <h3 className="mt-1 font-bold text-foreground">{page.payment.title}</h3>
            <p className="mt-2 text-sm text-foreground/80">{page.payment.description}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {page.payment.steps.map((step) => (
                <div key={step.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-semibold text-foreground">{step.title}</p>
                  <p className="mt-1 text-xs text-muted">{step.description}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">{page.payment.note}</p>
              <span className="mt-3 inline-flex rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
                {page.payment.action.label}
              </span>
          </section>
        </article>
      </aside>
    )
  }

  if (pageId === 'navigation') {
    return (
      <aside className="rounded-2xl border border-border bg-background p-5 shadow-xl shadow-foreground/10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Navbar & footer preview</p>
        <article className="mt-5 rounded-xl border border-border bg-soft p-5">
          <nav className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
            <strong className="text-foreground">{page.brand.first} <span className="text-primary">{page.brand.second}</span></strong>
            {page.navbar.links.map((link, index) => <span key={`nav-${index}`} className="text-sm text-foreground/80">{link.label}</span>)}
          </nav>
          <div className="mt-6">
            <strong className="text-foreground">{page.brand.first} <span className="text-primary">{page.brand.second}</span></strong>
            <p className="mt-2 text-sm text-muted">{page.footer.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {page.footer.links.map((link, index) => <span key={`footer-${index}`} className="text-xs text-foreground/80">{link.label}</span>)}
            </div>
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
              {page.footer.copyrightText.replace('{year}', String(currentYear))}
            </p>
          </div>
        </article>
      </aside>
    )
  }

  return (
    <aside className="rounded-2xl border border-border bg-background p-5 shadow-xl shadow-foreground/10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        Live preview
      </p>
      <article className="mt-5 rounded-xl border border-border bg-soft p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          {page.eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-bold text-foreground">{page.title}</h2>

        {pageId === 'contact' && (
          <>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-foreground/80">{page.intro}</p>
            <div className="mt-5 rounded-lg border border-border bg-background p-4">
              <p className="text-sm font-semibold text-primary">{page.supportCard.eyebrow}</p>
              <h3 className="mt-2 font-semibold text-foreground">{page.supportCard.title}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground/80">{page.supportCard.description}</p>
            </div>
          </>
        )}

        {pageId === 'faq' && (
          <>
            {page.intro && <p className="mt-4 text-sm leading-6 text-foreground/80">{page.intro}</p>}
            <div className="mt-5 space-y-3">
              {page.items.map((item, index) => (
                <div key={`faq-preview-${index}`} className="rounded-lg border border-border p-4">
                  <h3 className="font-semibold text-foreground">{item.question}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground/80">{item.answer}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {pageId === 'privacy' && (
          <>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-foreground/80">{page.intro}</p>
            <div className="mt-5 space-y-4">
              {page.sections.map((section, index) => (
                <section key={`privacy-preview-${index}`}>
                  <h3 className="font-semibold text-foreground">{section.heading}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground/80">{section.body}</p>
                </section>
              ))}
            </div>
          </>
        )}
      </article>
    </aside>
  )
}

export default function AdminContentPage({ mode = 'light', onModeChange }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(null)
  const [activePage, setActivePage] = useState('landing')
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadConfig() {
      try {
        const response = await fetch('/api/site-content')
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.error || 'Could not load the site content.')
        }
        const content = mergeSiteConfig(result.content ?? defaultSiteConfig)
        const errors = validateSiteConfig(content)
        if (errors.length > 0) {
          throw new Error(errors[0])
        }
        if (isMounted) setDraft(content)
      } catch (error) {
        if (isMounted) setLoadError(error.message)
      }
    }

    void loadConfig()
    return () => {
      isMounted = false
    }
  }, [])

  const validationErrors = useMemo(
    () => draft ? validateSiteConfig(draft) : [],
    [draft],
  )
  const page = activePage === 'navigation'
    ? draft
    : draft?.[activePage]

  const updateCurrentPage = (updatePage) => {
    setDraft((current) => ({
      ...current,
      [activePage]: updatePage(current[activePage]),
    }))
    setSaveMessage('')
    setSaveError('')
  }

  const updateField = (field, value) => {
    updateCurrentPage((current) => ({ ...current, [field]: value }))
  }

  const updateLandingSection = (section, updateSection) => {
    setDraft((current) => ({
      ...current,
      landing: {
        ...current.landing,
        [section]: updateSection(current.landing[section]),
      },
    }))
    setSaveMessage('')
    setSaveError('')
  }

  const updateLandingField = (section, field, value) => {
    updateLandingSection(section, (current) => ({ ...current, [field]: value }))
  }

  const updateLandingAction = (section, actionName, field, value) => {
    updateLandingSection(section, (current) => ({
      ...current,
      [actionName]: { ...current[actionName], [field]: value },
    }))
  }

  const updateLandingItem = (section, listName, index, field, value) => {
    updateLandingSection(section, (current) => ({
      ...current,
      [listName]: current[listName].map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      )),
    }))
  }

  const updateLandingList = (section, listName, items) => {
    updateLandingSection(section, (current) => ({ ...current, [listName]: items }))
  }

  const updateSiteSection = (section, updateSection) => {
    setDraft((current) => ({
      ...current,
      [section]: updateSection(current[section]),
    }))
    setSaveMessage('')
    setSaveError('')
  }

  const updateSiteField = (section, field, value) => {
    updateSiteSection(section, (current) => ({ ...current, [field]: value }))
  }

  const updateSiteItem = (section, listName, index, field, value) => {
    updateSiteSection(section, (current) => ({
      ...current,
      [listName]: current[listName].map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      )),
    }))
  }

  const updateListItem = (listName, index, field, value) => {
    updateCurrentPage((current) => ({
      ...current,
      [listName]: current[listName].map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      )),
    }))
  }

  const removeListItem = (listName, index) => {
    updateCurrentPage((current) => ({
      ...current,
      [listName]: current[listName].filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const saveConfig = async () => {
    const errors = validateSiteConfig(draft)
    if (errors.length > 0) {
      setSaveError(errors[0])
      return
    }

    setIsSaving(true)
    setSaveError('')
    setSaveMessage('')

    try {
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Could not save the site content.')
      }
      setDraft(result.content)
      setSaveMessage('Saved to the local MongoDB database.')
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Nexus Campus</p>
            <h1 className="mt-1 text-xl font-bold text-foreground">Website content editor</h1>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Link className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${workspaceStyles.secondaryButton}`} to="/admin">
              Back to dashboard
            </Link>
            {onModeChange && (
              <button
                type="button"
                aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
                onClick={onModeChange}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${workspaceStyles.secondaryButton}`}
              >
                {mode === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                try {
                  await logout()
                  navigate('/')
                } catch (error) {
                  setSaveError(error.message)
                }
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${workspaceStyles.secondaryButton}`}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Platform settings</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground">Website content</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Edit the public landing page, payment-model information, navigation, and policy copy. Save to publish your changes to the website.
            </p>
          </div>
          <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            Draft changes stay local until saved
          </span>
        </div>

        {loadError && (
          <p role="alert" className="mb-6 rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200">
            {loadError}
          </p>
        )}

        {!draft && !loadError && (
          <PageLoadingPlaceholder variant="admin-content-view" />
        )}

        {draft && page && (
          <>
            <nav aria-label="Editable website content" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {editablePages.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={activePage === item.id}
                  onClick={() => {
                    setActivePage(item.id)
                    setSaveError('')
                    setSaveMessage('')
                  }}
                  className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                    activePage === item.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-surface text-foreground/80 hover:border-primary/70 hover:text-primary'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <ViewTransition
              transitionKey={activePage}
              placeholderVariant="admin-content-view"
              className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]"
            >
              <>
              <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Content editor</p>
                    <h2 className="mt-1 text-lg font-bold text-foreground">Edit {editablePages.find((item) => item.id === activePage)?.label}</h2>
                  </div>
                  <span className="rounded-lg bg-soft px-3 py-1.5 text-xs font-medium text-muted">
                    {validationErrors.length === 0 ? 'Ready to save' : `${validationErrors.length} items to review`}
                  </span>
                </div>
                <div className="mt-5 space-y-4">
                  {activePage === 'landing' && (
                    <div className="space-y-6">
                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Hero carousel</legend>
                        <TextField label="Hero eyebrow" value={page.hero.eyebrow} maxLength={80} onChange={(value) => updateLandingField('hero', 'eyebrow', value)} />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Primary action label" value={page.hero.primaryAction.label} maxLength={80} onChange={(value) => updateLandingAction('hero', 'primaryAction', 'label', value)} />
                          <TextField label="Primary action path" value={page.hero.primaryAction.to} maxLength={240} onChange={(value) => updateLandingAction('hero', 'primaryAction', 'to', value)} />
                          <TextField label="Secondary action label" value={page.hero.secondaryAction.label} maxLength={80} onChange={(value) => updateLandingAction('hero', 'secondaryAction', 'label', value)} />
                          <TextField label="Secondary action path" value={page.hero.secondaryAction.to} maxLength={240} onChange={(value) => updateLandingAction('hero', 'secondaryAction', 'to', value)} />
                        </div>
                        {page.hero.slides.map((slide, index) => (
                          <fieldset key={slide.id} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Slide {index + 1}</legend>
                            <TextField label="Title" value={slide.title} maxLength={160} onChange={(value) => updateLandingItem('hero', 'slides', index, 'title', value)} />
                            <TextField label="Description" value={slide.description} maxLength={2000} multiline onChange={(value) => updateLandingItem('hero', 'slides', index, 'description', value)} />
                            <TextField label="Image alt text" value={slide.alt} maxLength={300} onChange={(value) => updateLandingItem('hero', 'slides', index, 'alt', value)} />
                            <button type="button" onClick={() => updateLandingList('hero', 'slides', page.hero.slides.filter((_, slideIndex) => slideIndex !== index))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove slide
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateLandingList('hero', 'slides', [...page.hero.slides, { id: `slide-${crypto.randomUUID()}`, title: '', description: '', alt: '', image: null, interval: 5000 }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add slide
                        </button>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">About section</legend>
                        <TextField label="Eyebrow" value={page.about.eyebrow} maxLength={80} onChange={(value) => updateLandingField('about', 'eyebrow', value)} />
                        <TextField label="Heading" value={page.about.title} maxLength={160} onChange={(value) => updateLandingField('about', 'title', value)} />
                        <TextField label="Description" value={page.about.description} maxLength={2000} multiline onChange={(value) => updateLandingField('about', 'description', value)} />
                        <TextField label="Roles-list heading" value={page.about.rolesHeading} maxLength={120} onChange={(value) => updateLandingField('about', 'rolesHeading', value)} />
                        {page.about.roles.map((role, index) => (
                          <fieldset key={`about-role-${index}`} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Role {index + 1}</legend>
                            <TextField label="Name" value={role.name} maxLength={100} onChange={(value) => updateLandingItem('about', 'roles', index, 'name', value)} />
                            <TextField label="Description" value={role.description} maxLength={500} multiline onChange={(value) => updateLandingItem('about', 'roles', index, 'description', value)} />
                            <button type="button" onClick={() => updateLandingList('about', 'roles', page.about.roles.filter((_, roleIndex) => roleIndex !== index))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove role
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateLandingList('about', 'roles', [...page.about.roles, { name: '', description: '' }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add role
                        </button>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Features section</legend>
                        <TextField label="Eyebrow" value={page.features.eyebrow} maxLength={80} onChange={(value) => updateLandingField('features', 'eyebrow', value)} />
                        <TextField label="Heading" value={page.features.title} maxLength={160} onChange={(value) => updateLandingField('features', 'title', value)} />
                        <TextField label="Description" value={page.features.description} maxLength={2000} multiline onChange={(value) => updateLandingField('features', 'description', value)} />
                        {page.features.portals.map((portal, index) => (
                          <fieldset key={portal.id} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Portal {index + 1}</legend>
                            <TextField label="Icon initials" value={portal.initials} maxLength={8} onChange={(value) => updateLandingItem('features', 'portals', index, 'initials', value)} />
                            <TextField label="Role label" value={portal.role} maxLength={100} onChange={(value) => updateLandingItem('features', 'portals', index, 'role', value)} />
                            <TextField label="Title" value={portal.title} maxLength={160} onChange={(value) => updateLandingItem('features', 'portals', index, 'title', value)} />
                            <TextField label="Description" value={portal.description} maxLength={1000} multiline onChange={(value) => updateLandingItem('features', 'portals', index, 'description', value)} />
                            <TextField label="Feature bullets (one per line)" value={portal.features.join('\n')} maxLength={2200} multiline onChange={(value) => updateLandingItem('features', 'portals', index, 'features', value.split('\n'))} />
                            <button type="button" onClick={() => updateLandingList('features', 'portals', page.features.portals.filter((_, portalIndex) => portalIndex !== index))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove portal
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateLandingList('features', 'portals', [...page.features.portals, { id: `portal-${crypto.randomUUID()}`, initials: '', role: '', title: '', description: '', features: [''] }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add portal
                        </button>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Why Nexus Campus section</legend>
                        <TextField label="Eyebrow" value={page.whyUs.eyebrow} maxLength={80} onChange={(value) => updateLandingField('whyUs', 'eyebrow', value)} />
                        <TextField label="Heading" value={page.whyUs.title} maxLength={160} onChange={(value) => updateLandingField('whyUs', 'title', value)} />
                        <TextField label="Description" value={page.whyUs.description} maxLength={2000} multiline onChange={(value) => updateLandingField('whyUs', 'description', value)} />
                        {page.whyUs.reasons.map((reason, index) => (
                          <fieldset key={reason.id} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Reason {index + 1}</legend>
                            <TextField label="Title" value={reason.title} maxLength={160} onChange={(value) => updateLandingItem('whyUs', 'reasons', index, 'title', value)} />
                            <TextField label="Description" value={reason.description} maxLength={1000} multiline onChange={(value) => updateLandingItem('whyUs', 'reasons', index, 'description', value)} />
                            <button type="button" onClick={() => updateLandingList('whyUs', 'reasons', page.whyUs.reasons.filter((_, reasonIndex) => reasonIndex !== index))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove reason
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateLandingList('whyUs', 'reasons', [...page.whyUs.reasons, { id: `reason-${crypto.randomUUID()}`, title: '', description: '' }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add reason
                        </button>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Payment model section</legend>
                        <p className="text-sm leading-6 text-muted">
                          Keep this section informational. Do not add prices or imply that online payment is available until those details are finalized.
                        </p>
                        <TextField label="Eyebrow" value={page.payment.eyebrow} maxLength={80} onChange={(value) => updateLandingField('payment', 'eyebrow', value)} />
                        <TextField label="Heading" value={page.payment.title} maxLength={160} onChange={(value) => updateLandingField('payment', 'title', value)} />
                        <TextField label="Description" value={page.payment.description} maxLength={2000} multiline onChange={(value) => updateLandingField('payment', 'description', value)} />
                        {page.payment.steps.map((step, index) => (
                          <fieldset key={step.id} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Step {index + 1}</legend>
                            <TextField label="Title" value={step.title} maxLength={160} onChange={(value) => updateLandingItem('payment', 'steps', index, 'title', value)} />
                            <TextField label="Description" value={step.description} maxLength={1000} multiline onChange={(value) => updateLandingItem('payment', 'steps', index, 'description', value)} />
                            <button type="button" onClick={() => updateLandingList('payment', 'steps', page.payment.steps.filter((_, stepIndex) => stepIndex !== index))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove step
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateLandingList('payment', 'steps', [...page.payment.steps, { id: `payment-${crypto.randomUUID()}`, title: '', description: '' }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add payment step
                        </button>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Action label" value={page.payment.action.label} maxLength={80} onChange={(value) => updateLandingAction('payment', 'action', 'label', value)} />
                          <TextField label="Action path" value={page.payment.action.to} maxLength={240} onChange={(value) => updateLandingAction('payment', 'action', 'to', value)} />
                        </div>
                        <TextField label="Pricing and availability note" value={page.payment.note} maxLength={500} multiline onChange={(value) => updateLandingField('payment', 'note', value)} />
                      </fieldset>
                      </div>
                  )}

                  {activePage === 'navigation' && (
                    <div className="space-y-6">
                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Brand and navbar</legend>
                        <TextField label="Brand first part" value={page.brand.first} maxLength={60} onChange={(value) => updateSiteField('brand', 'first', value)} />
                        <TextField label="Brand second part" value={page.brand.second} maxLength={60} onChange={(value) => updateSiteField('brand', 'second', value)} />
                        {page.navbar.links.map((link, index) => (
                          <fieldset key={`navbar-link-${index}`} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Navbar link {index + 1}</legend>
                            <TextField label="Link label" value={link.label} maxLength={80} onChange={(value) => updateSiteItem('navbar', 'links', index, 'label', value)} />
                            <TextField label="Internal path (example: /#about)" value={link.to} maxLength={240} onChange={(value) => updateSiteItem('navbar', 'links', index, 'to', value)} />
                            <button type="button" onClick={() => updateSiteSection('navbar', (current) => ({ ...current, links: current.links.filter((_, linkIndex) => linkIndex !== index) }))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove navbar link
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateSiteSection('navbar', (current) => ({ ...current, links: [...current.links, { label: '', to: '/' }] }))} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add navbar link
                        </button>
                      </fieldset>

                      <fieldset className="space-y-4 rounded-xl border border-border p-4">
                        <legend className="px-2 font-semibold text-primary">Footer</legend>
                        <TextField label="Tagline" value={page.footer.tagline} maxLength={300} multiline onChange={(value) => updateSiteField('footer', 'tagline', value)} />
                        <TextField label="Copyright text ({year} becomes the current year)" value={page.footer.copyrightText} maxLength={160} onChange={(value) => updateSiteField('footer', 'copyrightText', value)} />
                        {page.footer.links.map((link, index) => (
                          <fieldset key={`footer-link-${index}`} className="space-y-3 rounded-lg border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-foreground/80">Footer link {index + 1}</legend>
                            <TextField label="Link label" value={link.label} maxLength={80} onChange={(value) => updateSiteItem('footer', 'links', index, 'label', value)} />
                            <TextField label="Internal path (example: /faq)" value={link.href} maxLength={240} onChange={(value) => updateSiteItem('footer', 'links', index, 'href', value)} />
                            <button type="button" onClick={() => updateSiteSection('footer', (current) => ({ ...current, links: current.links.filter((_, linkIndex) => linkIndex !== index) }))} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove footer link
                            </button>
                          </fieldset>
                        ))}
                        <button type="button" onClick={() => updateSiteSection('footer', (current) => ({ ...current, links: [...current.links, { label: '', href: '/' }] }))} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                          Add footer link
                        </button>
                      </fieldset>
                    </div>
                  )}

                  {['contact', 'faq', 'privacy'].includes(activePage) && (
                    <>
                      <TextField label="Eyebrow" value={page.eyebrow} maxLength={80} onChange={(value) => updateField('eyebrow', value)} />
                      <TextField label="Page title" value={page.title} maxLength={120} onChange={(value) => updateField('title', value)} />
                    </>
                  )}

                  {activePage === 'contact' && (
                    <>
                      <TextField label="Introduction" value={page.intro} maxLength={2000} multiline onChange={(value) => updateField('intro', value)} />
                      <TextField label="Support card eyebrow" value={page.supportCard.eyebrow} maxLength={80} onChange={(value) => updateField('supportCard', { ...page.supportCard, eyebrow: value })} />
                      <TextField label="Support card title" value={page.supportCard.title} maxLength={160} onChange={(value) => updateField('supportCard', { ...page.supportCard, title: value })} />
                      <TextField label="Support card description" value={page.supportCard.description} maxLength={2000} multiline onChange={(value) => updateField('supportCard', { ...page.supportCard, description: value })} />
                    </>
                  )}

                  {activePage === 'faq' && (
                    <>
                      <TextField label="Optional introduction" value={page.intro} maxLength={2000} multiline onChange={(value) => updateField('intro', value)} />
                      <div className="space-y-4">
                        {page.items.map((item, index) => (
                          <fieldset key={`faq-item-${index}`} className="space-y-3 rounded-xl border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-primary">Question {index + 1}</legend>
                            <TextField label="Question" value={item.question} maxLength={180} onChange={(value) => updateListItem('items', index, 'question', value)} />
                            <TextField label="Answer" value={item.answer} maxLength={2000} multiline onChange={(value) => updateListItem('items', index, 'answer', value)} />
                            <button type="button" onClick={() => removeListItem('items', index)} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove question
                            </button>
                          </fieldset>
                        ))}
                      </div>
                      <button type="button" onClick={() => updateField('items', [...page.items, { question: '', answer: '' }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                        Add question
                      </button>
                    </>
                  )}

                  {activePage === 'privacy' && (
                    <>
                      <TextField label="Introduction" value={page.intro} maxLength={3000} multiline onChange={(value) => updateField('intro', value)} />
                      <div className="space-y-4">
                        {page.sections.map((section, index) => (
                          <fieldset key={`privacy-section-${index}`} className="space-y-3 rounded-xl border border-border p-4">
                            <legend className="px-2 text-sm font-semibold text-primary">Section {index + 1}</legend>
                            <TextField label="Section heading" value={section.heading} maxLength={180} onChange={(value) => updateListItem('sections', index, 'heading', value)} />
                            <TextField label="Section text" value={section.body} maxLength={5000} multiline onChange={(value) => updateListItem('sections', index, 'body', value)} />
                            <button type="button" onClick={() => removeListItem('sections', index)} className="text-sm font-semibold text-primary hover:text-primary">
                              Remove section
                            </button>
                          </fieldset>
                        ))}
                      </div>
                      <button type="button" onClick={() => updateField('sections', [...page.sections, { heading: '', body: '' }])} className="rounded-lg border border-primary/60 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                        Add section
                      </button>
                    </>
                  )}
                </div>

                {validationErrors.length > 0 && (
                  <ul className="mt-5 space-y-1 text-sm text-amber-300" aria-label="Validation issues">
                    {validationErrors.slice(0, 5).map((error) => <li key={error}>{error}</li>)}
                  </ul>
                )}
                {saveError && <p role="alert" className="mt-5 text-sm text-red-300">{saveError}</p>}
                {saveMessage && <p role="status" className="mt-5 text-sm text-emerald-300">{saveMessage}</p>}

                <button
                  type="button"
                  disabled={isSaving || validationErrors.length > 0}
                  onClick={saveConfig}
                  className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? 'Saving…' : 'Save content'}
                </button>
              </section>

              <PagePreview pageId={activePage} page={page} />
              </>
            </ViewTransition>
          </>
        )}
      </main>
    </div>
  )
}
