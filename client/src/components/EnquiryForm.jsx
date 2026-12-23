import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api, ApiError } from '../lib/api.js'
import { INTENTS } from '../site.config.js'
import { EASE_COAST } from '../lib/motion.js'

const field =
  'w-full border border-ink-line bg-ink-raised px-3.5 py-3 text-base text-shell sm:text-sm ' +
  'transition-colors duration-300 placeholder:text-shell-dim/50 hover:border-brass/40 ' +
  'focus:border-brass focus:outline-none'

const EMPTY = { name: '', email: '', phone: '', message: '', intent: 'site-visit' }

/**
 * The one conversion point on the site. On a property page, pass `property` so
 * the enquiry arrives already attached to the listing.
 */
export function EnquiryForm({ property = null, compact = false }) {
  const [values, setValues] = useState({
    ...EMPTY,
    intent: property ? 'site-visit' : 'general',
  })
  const [state, setState] = useState('idle') // idle | sending | sent
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  const update = (key) => (event) => {
    setValues((v) => ({ ...v, [key]: event.target.value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    setState('sending')
    setErrors({})
    setNotice('')

    try {
      await api.createEnquiry({ ...values, property: property?._id ?? null })
      setState('sent')
      setValues({ ...EMPTY, intent: property ? 'site-visit' : 'general' })
    } catch (err) {
      setState('idle')
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        setNotice('Some fields need another look.')
      } else {
        setNotice(err.message)
      }
    }
  }

  if (state === 'sent') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE_COAST }}
        className="border border-brass/40 bg-ink-raised p-8"
      >
        <p className="eyebrow">Received</p>
        <h3 className="mt-3 text-3xl">We will call you</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-shell-dim">
          Someone from the desk reads every enquiry the same working day. If you asked for a
          site visit, we will suggest two times you can choose between.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="link-wipe figures mt-6 text-xs tracking-[0.18em] text-brass uppercase"
        >
          Send another
        </button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {!compact && (
        <fieldset>
          <legend className="eyebrow mb-2.5">What do you need</legend>
          <div className="flex flex-wrap gap-2">
            {INTENTS.map((intent) => (
              <label key={intent.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="intent"
                  value={intent.value}
                  checked={values.intent === intent.value}
                  onChange={update('intent')}
                  className="peer sr-only"
                />
                <span className="figures block border border-ink-line px-3.5 py-2.5 text-[0.6875rem] tracking-[0.16em] uppercase transition-colors duration-300 peer-checked:border-brass peer-checked:text-brass peer-focus-visible:outline-2 peer-focus-visible:outline-brass-lit peer-focus-visible:outline-offset-3 hover:border-brass/40 sm:py-1.5 sm:tracking-[0.18em]">
                  {intent.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={errors.name}>
          <input
            className={field}
            value={values.name}
            onChange={update('name')}
            autoComplete="name"
            placeholder="Nagaraj Aithal"
          />
        </Field>

        <Field label="Email" error={errors.email}>
          <input
            className={field}
            type="email"
            value={values.email}
            onChange={update('email')}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>
      </div>

      <Field label="Phone" error={errors.phone} hint="Optional, but it is faster">
        <input
          className={field}
          type="tel"
          value={values.phone}
          onChange={update('phone')}
          autoComplete="tel"
          placeholder="+91 98450 00000"
        />
      </Field>

      <Field label="What would you like to know" error={errors.message}>
        <textarea
          className={`${field} min-h-32 resize-y`}
          value={values.message}
          onChange={update('message')}
          placeholder={
            property
              ? `I would like to see ${property.title} this weekend if it is free.`
              : 'Tell us the town, the budget, and when you want to move.'
          }
        />
      </Field>

      <AnimatePresence>
        {notice && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-brass-lit"
          >
            {notice}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={state === 'sending'}
        className="figures group relative min-h-[48px] w-full overflow-hidden border border-brass px-6 py-3.5 text-xs tracking-[0.22em] text-brass uppercase transition-colors duration-500 hover:text-ink disabled:opacity-50 sm:w-auto"
      >
        <span className="absolute inset-0 -translate-y-full bg-brass transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
        <span className="relative">
          {state === 'sending' ? 'Sending…' : property ? 'Ask about this house' : 'Send enquiry'}
        </span>
      </button>
    </form>
  )
}

function Field({ label, error, hint, children }) {
  return (
    <label className="block">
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
