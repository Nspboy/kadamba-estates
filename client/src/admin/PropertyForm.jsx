import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { api, ApiError } from '../lib/api.js'
import { KINDS } from '../site.config.js'
import { ErrorState, Loading } from '../components/States.jsx'

const field =
  'min-h-[44px] w-full border border-ink-line bg-ink-raised px-3 py-2.5 text-base text-shell sm:text-sm ' +
  'transition-colors duration-300 focus:border-brass focus:outline-none'

const BLANK = {
  title: '',
  slug: '',
  kind: 'villa',
  status: 'available',
  place: { town: '', district: 'Dakshina Kannada', lat: '', lng: '', distanceToSeaM: '' },
  price: { amount: '', unit: 'total', negotiable: false },
  spec: {
    beds: '',
    baths: '',
    builtUpSqft: '',
    plotAcres: '',
    facing: 'west',
    yearBuilt: '',
    floors: '',
  },
  features: '',
  images: [{ url: '', alt: '' }],
  summary: '',
  description: '',
  featured: false,
  order: 0,
}

/** Server wants numbers and arrays; the form holds strings. Convert at the edge. */
const num = (v) => (v === '' || v == null ? null : Number(v))

function toForm(property) {
  return {
    ...BLANK,
    ...property,
    place: { ...BLANK.place, ...property.place },
    price: { ...BLANK.price, ...property.price },
    spec: { ...BLANK.spec, ...property.spec },
    features: (property.features ?? []).join('\n'),
    images: property.images?.length ? property.images : BLANK.images,
  }
}

function toPayload(form) {
  return {
    title: form.title,
    slug: form.slug || undefined,
    kind: form.kind,
    status: form.status,
    place: {
      town: form.place.town,
      district: form.place.district,
      lat: num(form.place.lat),
      lng: num(form.place.lng),
      distanceToSeaM: num(form.place.distanceToSeaM),
    },
    price: {
      amount: num(form.price.amount),
      unit: form.price.unit,
      negotiable: form.price.negotiable,
    },
    spec: {
      beds: num(form.spec.beds),
      baths: num(form.spec.baths),
      builtUpSqft: num(form.spec.builtUpSqft),
      plotAcres: num(form.spec.plotAcres),
      facing: form.spec.facing,
      yearBuilt: num(form.spec.yearBuilt),
      floors: num(form.spec.floors),
    },
    features: form.features
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    images: form.images.filter((image) => image.url.trim() && image.alt.trim()),
    summary: form.summary,
    description: form.description,
    featured: form.featured,
    order: Number(form.order) || 0,
  }
}

export function PropertyForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)

  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(editing)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!editing) return undefined
    const controller = new AbortController()
    api
      .property(id, controller.signal)
      .then(({ property }) => setForm(toForm(property)))
      .catch((err) => {
        if (err.name !== 'AbortError') setLoadError(err)
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [id, editing])

  const set = (key) => (event) =>
    setForm((f) => ({
      ...f,
      [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }))

  const setIn = (group, key) => (event) =>
    setForm((f) => ({
      ...f,
      [group]: {
        ...f[group],
        [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
      },
    }))

  const setImage = (i, key) => (event) =>
    setForm((f) => ({
      ...f,
      images: f.images.map((image, index) =>
        index === i ? { ...image, [key]: event.target.value } : image,
      ),
    }))

  async function onSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setNotice('')

    try {
      const payload = toPayload(form)
      if (editing) await api.updateProperty(id, payload)
      else await api.createProperty(payload)
      navigate('/admin/listings')
    } catch (err) {
      setSaving(false)
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        setNotice('Some fields need another look.')
      } else {
        setNotice(err.message)
      }
    }
  }

  if (loading) return <Loading label="Loading the listing" />
  if (loadError) return <ErrorState error={loadError} />

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">{editing ? 'Edit listing' : 'New listing'}</h1>
          <p className="figures mt-1.5 text-xs text-shell-dim">
            {editing ? form.slug : 'The slug is generated from the title if you leave it blank.'}
          </p>
        </div>
        <Link
          to="/admin/listings"
          className="figures text-[0.6875rem] tracking-[0.2em] text-shell-dim uppercase hover:text-shell"
        >
          Cancel
        </Link>
      </header>

      <form onSubmit={onSubmit} noValidate className="space-y-10">
        <Group title="The listing">
          <Row>
            <Field label="Title" error={errors.title} wide>
              <input className={field} value={form.title} onChange={set('title')} />
            </Field>
            <Field label="Slug" error={errors.slug} hint="optional">
              <input className={field} value={form.slug} onChange={set('slug')} />
            </Field>
          </Row>

          <Row>
            <Field label="Type" error={errors.kind}>
              <select className={field} value={form.kind} onChange={set('kind')}>
                {KINDS.map((kind) => (
                  <option key={kind.value} value={kind.value}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status" error={errors.status}>
              <select className={field} value={form.status} onChange={set('status')}>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </Field>
            <Field label="Coast order" error={errors.order} hint="0 is northernmost">
              <input
                className={field}
                type="number"
                value={form.order}
                onChange={set('order')}
              />
            </Field>
            <Field label="Featured">
              <label className="flex h-[42px] items-center gap-2.5 text-sm text-shell-dim">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={set('featured')}
                  className="h-4 w-4 accent-[var(--color-brass)]"
                />
                Show on the home page
              </label>
            </Field>
          </Row>

          <Field label="Summary" error={errors.summary} hint="one or two sentences, shown on cards">
            <textarea
              className={`${field} min-h-20 resize-y`}
              value={form.summary}
              onChange={set('summary')}
            />
          </Field>

          <Field label="Description" error={errors.description}>
            <textarea
              className={`${field} min-h-40 resize-y`}
              value={form.description}
              onChange={set('description')}
            />
          </Field>
        </Group>

        <Group title="Where it is">
          <Row>
            <Field label="Town" error={errors['place.town']}>
              <input className={field} value={form.place.town} onChange={setIn('place', 'town')} />
            </Field>
            <Field label="District">
              <input
                className={field}
                value={form.place.district}
                onChange={setIn('place', 'district')}
              />
            </Field>
            <Field label="Latitude" error={errors['place.lat']} hint="12 to 15">
              <input
                className={field}
                type="number"
                step="0.0001"
                value={form.place.lat}
                onChange={setIn('place', 'lat')}
              />
            </Field>
            <Field label="Longitude" error={errors['place.lng']} hint="74 to 76">
              <input
                className={field}
                type="number"
                step="0.0001"
                value={form.place.lng}
                onChange={setIn('place', 'lng')}
              />
            </Field>
            <Field label="Metres to the sea" error={errors['place.distanceToSeaM']}>
              <input
                className={field}
                type="number"
                value={form.place.distanceToSeaM ?? ''}
                onChange={setIn('place', 'distanceToSeaM')}
              />
            </Field>
          </Row>
        </Group>

        <Group title="Asking price">
          <Row>
            <Field label="Amount in rupees" error={errors['price.amount']}>
              <input
                className={field}
                type="number"
                value={form.price.amount}
                onChange={setIn('price', 'amount')}
              />
            </Field>
            <Field label="Basis">
              <select
                className={field}
                value={form.price.unit}
                onChange={setIn('price', 'unit')}
              >
                <option value="total">Total</option>
                <option value="perSqft">Per square foot</option>
              </select>
            </Field>
            <Field label="Negotiable">
              <label className="flex h-[42px] items-center gap-2.5 text-sm text-shell-dim">
                <input
                  type="checkbox"
                  checked={form.price.negotiable}
                  onChange={setIn('price', 'negotiable')}
                  className="h-4 w-4 accent-[var(--color-brass)]"
                />
                Open to offers
              </label>
            </Field>
          </Row>
        </Group>

        <Group title="The numbers" hint="Leave blank where it does not apply — plots have no bedrooms.">
          <Row>
            {[
              ['beds', 'Bedrooms'],
              ['baths', 'Bathrooms'],
              ['builtUpSqft', 'Built up, sq ft'],
              ['plotAcres', 'Plot, acres'],
              ['floors', 'Floors'],
              ['yearBuilt', 'Year built'],
            ].map(([key, label]) => (
              <Field key={key} label={label} error={errors[`spec.${key}`]}>
                <input
                  className={field}
                  type="number"
                  step={key === 'plotAcres' ? '0.01' : '1'}
                  value={form.spec[key] ?? ''}
                  onChange={setIn('spec', key)}
                />
              </Field>
            ))}
            <Field label="Facing">
              <select
                className={field}
                value={form.spec.facing}
                onChange={setIn('spec', 'facing')}
              >
                {['west', 'east', 'north', 'south', 'north-west', 'south-west'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
          </Row>
        </Group>

        <Group title="What is there" hint="One line per feature.">
          <Field label="Features" error={errors.features}>
            <textarea
              className={`${field} min-h-32 resize-y font-mono text-xs`}
              value={form.features}
              onChange={set('features')}
              placeholder={'Exposed laterite block walls\nReclaimed teak joinery'}
            />
          </Field>
        </Group>

        <Group title="Photographs" hint="The first image is the cover. Alt text is required — it is read aloud.">
          <div className="space-y-4">
            {form.images.map((image, i) => (
              <div key={i} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  className={field}
                  value={image.url}
                  onChange={setImage(i, 'url')}
                  placeholder="https://images.unsplash.com/photo-…"
                />
                <input
                  className={field}
                  value={image.alt}
                  onChange={setImage(i, 'alt')}
                  placeholder="What the photograph shows"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      images: f.images.length > 1 ? f.images.filter((_, x) => x !== i) : f.images,
                    }))
                  }
                  disabled={form.images.length === 1}
                  className="figures min-h-[44px] border border-ink-line px-3 py-2.5 text-[0.6875rem] tracking-[0.16em] text-shell-dim uppercase hover:border-brass/50 hover:text-shell disabled:opacity-30 sm:py-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {errors.images && <p className="mt-2 text-xs text-brass-lit">{errors.images}</p>}

          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, images: [...f.images, { url: '', alt: '' }] }))}
            className="link-wipe figures mt-4 text-[0.6875rem] tracking-[0.2em] text-brass uppercase"
          >
            Add another photograph
          </button>
        </Group>

        {notice && (
          <p role="alert" className="text-sm text-brass-lit">
            {notice}
          </p>
        )}

        <div className="flex flex-col-reverse items-stretch gap-4 border-t border-ink-line pt-8 sm:flex-row sm:items-center sm:gap-6">
          <button
            type="submit"
            disabled={saving}
            className="figures min-h-[48px] border border-brass px-6 py-3 text-xs tracking-[0.22em] text-brass uppercase transition-colors duration-500 hover:bg-brass hover:text-ink disabled:opacity-50"
          >
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish listing'}
          </button>
          <Link
            to="/admin/listings"
            className="figures py-2 text-center text-[0.6875rem] tracking-[0.2em] text-shell-dim uppercase hover:text-shell sm:text-left"
          >
            Discard
          </Link>
        </div>
      </form>
    </>
  )
}

function Group({ title, hint, children }) {
  return (
    <fieldset className="border-t border-ink-line pt-6">
      <legend className="sr-only">{title}</legend>
      <p className="eyebrow">{title}</p>
      {hint && <p className="mt-1.5 mb-5 text-xs text-shell-dim">{hint}</p>}
      <div className={`${hint ? '' : 'mt-5'} space-y-4`}>{children}</div>
    </fieldset>
  )
}

function Row({ children }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
}

function Field({ label, error, hint, wide, children }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
      <span className="eyebrow mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span>{label}</span>
        {hint && (
          <span className="tracking-[0.06em] text-shell-dim/60 normal-case">{hint}</span>
        )}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-brass-lit">{error}</span>}
    </label>
  )
}
