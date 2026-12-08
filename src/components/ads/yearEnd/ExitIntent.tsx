'use client'

/* eslint-disable @next/next/no-img-element -- 600px Blob card thumbnails, see YearEndLanding */

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Users, Handshake, Crown, WhatsappLogo, X } from '@phosphor-icons/react'
import { getAttribution } from '@/lib/attribution'
import { isValidPhone } from '@/lib/phone'
import { track } from '../track'
import { BANDS, COUNTS, FEATURED, inr, whatsappHref, type Gift, type PageConfig } from './data'

/**
 * Exit-intent offer for the year-end landing pages: "Before you go, we'll
 * pack a box for you." Three taps fill a live gift box with real catalogue
 * products and the visitor's company name, then one short contact step.
 *
 * Triggers once per browser session, never in the first few seconds, and
 * never while the visitor is mid-way through the main quote form:
 * - desktop: the pointer leaves through the top of the window (toward the tabs or back button);
 * - touch: a fast upward flick after reading at least a third of the page.
 */

const SEEN_KEY = 'ye_exit_seen'
export const LEAD_SENT_KEY = 'ye_lead_sent'
const ARM_AFTER_MS = 8000

const WHO = [
  { key: 'team', label: 'Our team', note: 'Employees and new joiners', Icon: Users },
  { key: 'clients', label: 'Clients', note: 'Partners and customers', Icon: Handshake },
  { key: 'leaders', label: 'Leadership', note: 'Senior people and VIPs', Icon: Crown },
] as const
type WhoKey = (typeof WHO)[number]['key']

// The same budget and count options as the main quote form.
const BUDGETS = BANDS.filter(b => b.key !== 'any')

// Gifts with clean photography (hand-picked for the pages) go in the box first.
const CLEAN = new Set(Object.values(FEATURED).flat())

interface Props {
  page: PageConfig
  gifts: Gift[]
  company: string
  setCompany: (v: string) => void
  /** True while the visitor is busy elsewhere (quote form step 2, quick view open, sending). */
  suppressed: boolean
}

function useExitIntent(enabled: boolean) {
  const [fired, setFired] = useState(false)
  useEffect(() => {
    if (!enabled || fired) return
    try {
      if (sessionStorage.getItem(SEEN_KEY) || localStorage.getItem(LEAD_SENT_KEY)) return
    } catch {}
    let armed = false
    const arm = setTimeout(() => (armed = true), ARM_AFTER_MS)
    const fire = () => {
      if (!armed) return
      setFired(true)
    }
    // Desktop: leaving through the top edge.
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) fire()
    }
    // Touch: a quick upward flick after reading a third of the page.
    let maxY = 0
    let lastY = window.scrollY
    let lastT = performance.now()
    const onScroll = () => {
      const y = window.scrollY
      const t = performance.now()
      maxY = Math.max(maxY, y)
      const speed = (lastY - y) / Math.max(1, t - lastT) // px per ms, positive when scrolling up
      const readEnough = maxY > (document.documentElement.scrollHeight - innerHeight) * 0.33
      if (readEnough && speed > 2.2 && y > 400) fire()
      lastY = y
      lastT = t
    }
    const coarse = matchMedia('(pointer: coarse)').matches
    if (coarse) window.addEventListener('scroll', onScroll, { passive: true })
    else document.documentElement.addEventListener('mouseout', onOut)
    return () => {
      clearTimeout(arm)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('mouseout', onOut)
    }
  }, [enabled, fired])
  return fired
}

export default function ExitIntent({ page, gifts, company, setCompany, suppressed }: Props) {
  const uid = useId()
  const fired = useExitIntent(!suppressed)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [who, setWho] = useState<WhoKey | null>(null)
  const [budget, setBudget] = useState<string | null>(null)
  const [count, setCount] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; form?: string }>({})
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<string | false>(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!fired || suppressed) return
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {}
    returnFocus.current = document.activeElement as HTMLElement
    const t = setTimeout(() => {
      setOpen(true)
      track('exit_intent_shown', { page: page.key })
    }, 0)
    return () => clearTimeout(t)
    // Opens once, when the trigger fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fired])

  const close = (reason: string) => {
    setOpen(false)
    if (!done) track('exit_intent_dismissed', { page: page.key, step, reason })
    returnFocus.current?.focus?.()
  }

  // Escape closes; Tab stays inside the dialog; the page behind does not scroll.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = dialogRef.current
    el?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close('escape')
      if (e.key !== 'Tab' || !el) return
      const f = [...el.querySelectorAll<HTMLElement>('button, input, a[href]')].filter(x => !x.hasAttribute('disabled'))
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, step, done])

  const b = BUDGETS.find(x => x.key === budget) ?? null

  // Three photographed gifts for the answers so far: within budget, ordered
  // by who it is for, hampers and sets mixed.
  const picks = useMemo(() => {
    const inBudget = gifts.filter(g => (g.img || g.imgFull) && (!b || (g.price >= b.min && g.price < b.max)))
    const clean = inBudget.filter(g => CLEAN.has(g.id))
    const pool = clean.length >= 3 ? clean : clean.concat(inBudget.filter(g => !CLEAN.has(g.id)))
    const ordered =
      who === 'leaders'
        ? pool.slice().sort((x, y) => y.price - x.price)
        : who === 'clients'
          ? pool.slice().sort((x, y) => Number(x.kind === 'set') - Number(y.kind === 'set') || y.price - x.price)
          : pool
    if (ordered.length <= 3) return ordered
    const hs = ordered.filter(g => g.kind === 'hamper')
    const es = ordered.filter(g => g.kind === 'set')
    const mix: Gift[] = []
    for (let i = 0; mix.length < 3 && i < Math.max(hs.length, es.length); i++) {
      if (hs[i]) mix.push(hs[i])
      if (es[i] && mix.length < 3) mix.push(es[i])
    }
    return mix
  }, [gifts, b, who])

  const filled = (who ? 1 : 0) + (budget ? 1 : 0) + (count ? 1 : 0)
  const companyName = company.trim()

  const choose = (fn: () => void) => {
    fn()
    // A beat so the tap registers before the next question slides in.
    setTimeout(() => setStep(s => Math.min(s + 1, 3)), 180)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!name.trim()) errs.name = 'Please add your name.'
    if (!isValidPhone(phone)) errs.phone = 'Please enter a 10-digit mobile number.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const whoLabel = WHO.find(w => w.key === who)?.label ?? ''
    const c = COUNTS.find(x => x.key === count)
    setSending(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          company: companyName || undefined,
          occasion: page.occasion === 'year_end' ? 'year_end' : who === 'clients' ? 'client_gifting' : 'other',
          notes: [
            'Requested: sample box suggestion and quote (exit-intent pop-up)',
            `For: ${whoLabel}`,
            b ? `Budget per gift: ${b.label}` : '',
            c ? `Number of gifts: ${c.label}` : '',
            picks.length ? `Suggested box: ${picks.map(g => `${g.name} (#${g.id})`).join('; ')}` : '',
            `Landing page: ads ${page.key}`,
          ]
            .filter(Boolean)
            .join('\n'),
          summary: [
            `A quote for ${c?.label ?? 'your'} gifts for ${whoLabel.toLowerCase()}${b ? `, ${b.label} each` : ''}.`,
            picks.length ? `Gifts in your box: ${picks.map(g => g.name).join(', ')}.` : '',
          ]
            .filter(Boolean)
            .join('\n'),
          attribution: getAttribution(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      track('generate_lead', {
        lead_type: 'exit_intent',
        currency: 'INR',
        value: (c?.mid ?? 18) * (b?.mid ?? 750),
        ad_group: page.key,
      })
      try {
        localStorage.setItem(LEAD_SENT_KEY, '1')
      } catch {}
      setDone(data.refCode || data.referenceCode || '')
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Something went wrong. Please try again.' })
    } finally {
      setSending(false)
    }
  }

  if (!open) return null

  const titleId = `${uid}-title`
  return (
    <div className="ye-xi-scrim" onMouseDown={e => e.target === e.currentTarget && close('backdrop')}>
      <div ref={dialogRef} className={`ye-xi${step === 3 && done === false ? ' ye-xi--last' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="ye-xi-close" onClick={() => close('button')} aria-label="Close">
          <X size={16} weight="bold" aria-hidden="true" />
        </button>

        {/* Left: the box, which fills as the visitor answers. */}
        <div className="ye-xi-stage" aria-hidden="true">
          <div className={`ye-xi-box${filled === 3 || done !== false ? ' is-full' : ''}`}>
            <div className="ye-xi-lid">
              <svg viewBox="0 0 120 54" width="92" height="42">
                <path
                  d="M60 46C44 16 12 10 10 28s28 18 50 18zM60 46c16-30 48-36 50-18s-28 18-50 18z"
                  fill="none"
                  stroke={page.season === 'christmas' ? '#9B2335' : '#C9A84C'}
                  strokeWidth="9"
                  strokeLinejoin="round"
                />
                <circle cx="60" cy="46" r="8" fill={page.season === 'christmas' ? '#9B2335' : '#C9A84C'} />
              </svg>
            </div>
            <div className="ye-xi-body">
              <div className="ye-xi-tray">
                {[0, 1, 2].map(i => {
                  const g = picks[i]
                  const show = g && filled > i
                  return (
                    <div key={i} className={`ye-xi-slot${show ? ' is-in' : ''}`} style={{ transitionDelay: `${i * 60}ms` }}>
                      {show ? (
                        <>
                          <img src={g.img ?? g.imgFull ?? ''} alt="" />
                          <span className="ye-num">{inr(g.price)}</span>
                        </>
                      ) : null}
                    </div>
                  )
                })}
              </div>
              <div className="ye-xi-sleeve">
                <p className={`ye-serif${companyName ? '' : ' is-empty'}`}>{(companyName || 'Your company').toUpperCase()}</p>
              </div>
            </div>
          </div>
          <p className="ye-xi-caption">
            {filled === 0
              ? 'Your box, packed as you answer'
              : filled < 3
                ? `${filled} of 3 packed`
                : picks.length
                  ? 'Packed from our live catalogue'
                  : 'We will build this one for your budget'}
          </p>
        </div>

        {/* Right: one question at a time. */}
        <div className="ye-xi-panel">
          {done !== false ? (
            <div className="ye-xi-step" key="done">
              <span className="ye-xi-check" aria-hidden="true">
                <Check size={22} weight="bold" />
              </span>
              <h2 id={titleId} className="ye-serif ye-xi-title" data-autofocus tabIndex={-1}>
                Your box is on our desk.
              </h2>
              <p className="ye-xi-lede">
                We will send it on WhatsApp with a written quote. We reply within 1 hour on business days.
                {done ? (
                  <>
                    {' '}
                    Your reference is <strong>{done}</strong>.
                  </>
                ) : null}
              </p>
              <div className="ye-xi-actions">
                <a
                  className="ye-btn ye-btn--green"
                  href={whatsappHref(`Hi MintBox, I just asked for a sample box${done ? ` (ref ${done})` : ''}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track('whatsapp_click', { location: 'exit_intent_done' })}
                >
                  <WhatsappLogo size={18} aria-hidden="true" />
                  Chat with us now
                </a>
                <button type="button" className="ye-xi-skip" onClick={() => close('done')}>
                  Keep browsing
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="ye-xi-head">
                <p className="ye-xi-progress">{step < 3 ? `Question ${step + 1} of 3` : 'Last step'}</p>
                <div className="ye-xi-dots" aria-hidden="true">
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} className={i <= step ? 'is-on' : undefined} />
                  ))}
                </div>
              </div>

              {step === 0 && (
                <div className="ye-xi-step" key="s0">
                  <h2 id={titleId} className="ye-serif ye-xi-title">
                    Before you go, let us pack a box for you
                  </h2>
                  <p className="ye-xi-lede">Three taps. We fill it with real gifts from the catalogue, with your name on the sleeve.</p>
                  <p className="ye-xi-q">Who is it for?</p>
                  <div className="ye-xi-tiles">
                    {WHO.map(({ key, label, note, Icon }, i) => (
                      <button
                        key={key}
                        type="button"
                        className="ye-xi-tile"
                        aria-pressed={who === key}
                        data-autofocus={i === 0 ? true : undefined}
                        onClick={() => choose(() => setWho(key))}
                      >
                        <Icon size={24} weight="duotone" aria-hidden="true" />
                        <span className="ye-xi-tile-l">{label}</span>
                        <span className="ye-xi-tile-n">{note}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="ye-xi-step" key="s1">
                  <h2 id={titleId} className="ye-serif ye-xi-title">
                    What would you like to spend per gift?
                  </h2>
                  <p className="ye-xi-lede">Before GST. Branding and the mockup are included.</p>
                  <div className="ye-xi-options">
                    {BUDGETS.map((x, i) => (
                      <button
                        key={x.key}
                        type="button"
                        className="ye-xi-option"
                        aria-pressed={budget === x.key}
                        data-autofocus={i === 0 ? true : undefined}
                        onClick={() => choose(() => setBudget(x.key))}
                      >
                        {x.label}
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="ye-xi-step" key="s2">
                  <h2 id={titleId} className="ye-serif ye-xi-title">
                    And roughly how many?
                  </h2>
                  <p className="ye-xi-lede">Minimum 10. A rough number is fine.</p>
                  <div className="ye-xi-options">
                    {COUNTS.map((x, i) => (
                      <button
                        key={x.key}
                        type="button"
                        className="ye-xi-option"
                        aria-pressed={count === x.key}
                        data-autofocus={i === 0 ? true : undefined}
                        onClick={() => choose(() => setCount(x.key))}
                      >
                        {x.label} gifts
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <form className="ye-xi-step" key="s3" onSubmit={submit} noValidate>
                  <h2 id={titleId} className="ye-serif ye-xi-title">
                    {picks.length ? 'Your box is packed. Where should we send it?' : 'We will build this box for you'}
                  </h2>
                  <p className="ye-xi-lede">We send the box and a written quote on WhatsApp. No payment until you approve.</p>
                  <label className="ye-field">
                    <span className="ye-legend">Name on the sleeve</span>
                    <input
                      className="ye-input"
                      autoComplete="organization"
                      placeholder="Your company"
                      maxLength={40}
                      value={company}
                      onChange={e => setCompany(e.target.value.slice(0, 40))}
                    />
                  </label>
                  <div className="ye-two">
                    <label className="ye-field">
                      <span className="ye-legend">Your name</span>
                      <input
                        className="ye-input"
                        autoComplete="name"
                        data-autofocus
                        value={name}
                        onChange={e => setName(e.target.value)}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? `${uid}-name` : undefined}
                      />
                      {errors.name && (
                        <p id={`${uid}-name`} className="ye-err" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </label>
                    <label className="ye-field">
                      <span className="ye-legend">WhatsApp number</span>
                      <span className="ye-phone">
                        <span aria-hidden="true">+91</span>
                        <input
                          className="ye-input"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          aria-invalid={!!errors.phone}
                          aria-describedby={errors.phone ? `${uid}-phone` : undefined}
                        />
                      </span>
                      {errors.phone && (
                        <p id={`${uid}-phone`} className="ye-err" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </label>
                  </div>
                  {errors.form && (
                    <p className="ye-err" role="alert">
                      {errors.form}
                    </p>
                  )}
                  <button type="submit" className="ye-btn ye-btn--green ye-btn--block" disabled={sending}>
                    {sending ? 'Sending…' : 'Send me this box'}
                  </button>
                </form>
              )}

              <div className="ye-xi-foot">
                {step > 0 ? (
                  <button type="button" className="ye-xi-skip" onClick={() => setStep(s => s - 1)}>
                    <ArrowLeft size={14} aria-hidden="true" /> Back
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" className="ye-xi-skip" onClick={() => close('no_thanks')}>
                  No thanks
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
