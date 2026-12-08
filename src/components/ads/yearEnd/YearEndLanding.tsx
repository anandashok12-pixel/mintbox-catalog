'use client'

/* eslint-disable @next/next/no-img-element -- product photos are 600px Blob
   thumbnails made for cards (see src/lib/cardImage.ts); running them through
   next/image would spend the image-optimisation quota for nothing. */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Plus, Star, WhatsappLogo, X } from '@phosphor-icons/react'
import { getAttribution } from '@/lib/attribution'
import { isValidPhone } from '@/lib/phone'
import { CLIENTS } from '@/components/content/ClientLogos'
import { track } from '../track'
import ExitIntent, { LEAD_SENT_KEY } from './ExitIntent'
import {
  BANDS,
  COUNTS,
  DEADLINES,
  EMAIL,
  FEATURED,
  GSTIN,
  MAPS_URL,
  MOQ,
  OCCASIONS,
  PHONE_DISPLAY,
  PHONE_HREF,
  PHOTOS,
  REVIEWS,
  STEPS,
  THANKS_PATH,
  faqsFor,
  inr,
  whatsappHref,
  type Band,
  type Gift,
  type PageConfig,
} from './data'

interface Props {
  page: PageConfig
  gifts: Gift[]
  rating: number
  reviewCount: number
}

type Errors = Partial<Record<'count' | 'name' | 'email' | 'phone' | 'form', string>>

const PAGE_SIZE = 12
const NAME_MAX = 40
/** Reviews shown as cards, by index into REVIEWS. */
const SHOWN_REVIEWS = [0, 1, 3]

const inBand = (g: Gift, b: Band) => g.price >= b.min && g.price < b.max
const kindLabel = (g: Gift) => (g.kind === 'hamper' ? 'Hamper' : 'Executive set')
const summary = (g: Gift) => (g.features.length ? g.features.slice(0, 3).join(', ') : g.description)

/** Product photo: the card thumbnail, falling back to the original if the thumbnail is missing. */
function GiftImg({ gift, alt = '', lazy = true }: { gift: Gift; alt?: string; lazy?: boolean }) {
  const [src, setSrc] = useState(gift.img ?? gift.imgFull)
  if (!src) return <div className="ye-noimg">Photos on request</div>
  return (
    <img
      src={src}
      alt={alt}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => {
        if (gift.imgFull && src !== gift.imgFull) setSrc(gift.imgFull)
      }}
    />
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="ye-chip" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  )
}

function WhatsAppLink({ className, label = 'WhatsApp us', where }: { className: string; label?: string; where: string }) {
  return (
    <a
      className={className}
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('whatsapp_click', { location: where })}
    >
      <WhatsappLogo size={18} weight="regular" aria-hidden="true" />
      {label}
    </a>
  )
}

/** Whole days left until the deadline (0 on the last day), or null before hydration. */
function useDaysLeft(target: string | null) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    // Starts after hydration (the server cannot know the visitor's clock).
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const t = setInterval(tick, 60_000)
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [target])
  if (!target || now === null) return null
  const ms = new Date(target).getTime() - now
  return { days: Math.max(0, Math.floor(ms / 864e5)), over: ms <= 0 }
}

/** True while the element is on screen. */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

export default function YearEndLanding({ page, gifts, rating, reviewCount }: Props) {
  const router = useRouter()
  const uid = useId()
  const xmas = page.season === 'christmas'
  const seasonal = page.season !== null
  const deadline = page.season ? DEADLINES[page.season] : null
  const left = useDaysLeft(deadline)
  const christmasOver = useDaysLeft(seasonal ? DEADLINES.christmas : null)?.over ?? false

  // Shared state: the company name drives the hero sleeve, the branding band
  // and the quote form; the budget drives the catalogue and the form.
  const [company, setCompany] = useState('')
  const [band, setBand] = useState('any')
  const [kind, setKind] = useState<'all' | 'hamper' | 'set'>('all')
  const [browsing, setBrowsing] = useState(false)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [added, setAdded] = useState<number[]>([])
  const [qv, setQv] = useState<number | null>(null)

  // Quote form
  const [step, setStep] = useState<1 | 2>(1)
  const [count, setCount] = useState<string | null>(null)
  const [occ, setOcc] = useState<string | null>(null)
  const [needBy, setNeedBy] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [trap, setTrap] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const quoteRef = useRef<HTMLElement>(null)
  const catRef = useRef<HTMLElement>(null)
  const quoteOnScreen = useOnScreen(quoteRef)

  const byId = useMemo(() => new Map(gifts.map(g => [g.id, g])), [gifts])
  const bandDef = BANDS.find(b => b.key === band) ?? BANDS[0]
  const companyName = company.trim()
  const initials = companyName
    ? companyName.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'MB'

  const toggle = useCallback((id: number) => {
    setAdded(a => (a.includes(id) ? a.filter(x => x !== id) : [...a, id]))
  }, [])

  // The hand-picked shortlist for this page. If ids have gone out of stock,
  // top it up from the catalogue so the grid never looks broken.
  const featured = useMemo(() => {
    const picked = FEATURED[page.key].map(id => byId.get(id)).filter((g): g is Gift => !!g && !!(g.img || g.imgFull))
    if (picked.length >= 8) return picked.slice(0, 8)
    const extra = gifts.filter(g => (g.img || g.imgFull) && !picked.includes(g) && g.price >= 800)
    return picked.concat(extra).slice(0, 8)
  }, [page.key, byId, gifts])
  const heroPicks = featured.slice(0, 3)

  const inKind = useMemo(() => gifts.filter(g => kind === 'all' || g.kind === kind), [gifts, kind])
  const list = useMemo(() => inKind.filter(g => inBand(g, bandDef)), [inKind, bandDef])
  const hamperCount = gifts.filter(g => g.kind === 'hamper').length
  const setTotal = gifts.length - hamperCount
  // Starting prices come from the live catalogue; the fallbacks only show if the CMS query failed.
  const cheapest = (k: Gift['kind'], fallback: number) => {
    const v = Math.min(...gifts.filter(g => g.kind === k).map(g => g.price))
    return Number.isFinite(v) ? v : fallback
  }
  const minHamper = cheapest('hamper', 280)
  const minSet = cheapest('set', 350)
  const minAll = Math.min(minHamper, minSet)

  const cart = added.map(id => byId.get(id)).filter((g): g is Gift => !!g)
  const n = cart.length
  const cartLabel = n ? ` (${n})` : ''
  const qvGift = qv !== null ? byId.get(qv) ?? null : null
  const countDef = COUNTS.find(c => c.key === count) ?? null

  // Quick-view drawer: Escape closes, focus moves in and back out, page behind does not scroll.
  const qvClose = useRef<HTMLButtonElement>(null)
  const qvOpener = useRef<HTMLElement | null>(null)
  const openQv = (id: number) => {
    qvOpener.current = document.activeElement as HTMLElement
    setQv(id)
  }
  useEffect(() => {
    if (qv === null) return
    qvClose.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQv(null)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      qvOpener.current?.focus()
    }
  }, [qv])

  const openCatalogue = () => {
    setBrowsing(true)
    track('catalogue_browse_all', { page: page.key })
  }

  const goStep2 = () => {
    if (!count) {
      setErrors({ count: 'Pick roughly how many gifts you need.' })
      return
    }
    setErrors({})
    track('quote_step_1', { quantity_band: count, budget_band: band, page: page.key })
    setStep(2)
    requestAnimationFrame(() => nameRef.current?.focus())
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (step === 1) return goStep2()
    const e: Errors = {}
    if (!name.trim()) e.name = 'Please add your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Please enter a valid work email.'
    if (!isValidPhone(phone)) e.phone = 'Please enter a 10-digit mobile number.'
    setErrors(e)
    if (Object.keys(e).length) return
    // Bots fill every field; people never see this one. Pretend it worked.
    if (trap) return router.push(THANKS_PATH)

    const c = countDef!
    const occasion = page.season ? page.occasion : OCCASIONS.find(o => o.label === occ)?.value ?? page.occasion
    setSending(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: companyName || undefined,
          occasion,
          notes: [
            'Requested: written quote',
            `Number of gifts: ${c.label}`,
            `Budget per gift: ${bandDef.label}`,
            !seasonal && occ ? `Occasion: ${occ}` : '',
            needBy ? `Needed by: ${needBy}` : '',
            cart.length ? `Gifts of interest: ${cart.map(g => `${g.name} (#${g.id})`).join('; ')}` : '',
            `Landing page: ads ${page.key}`,
          ]
            .filter(Boolean)
            .join('\n'),
          items: cart.map(g => ({ productId: String(g.id), productName: g.name, quantity: c.low, unitPrice: g.price })),
          summary: [
            `A written quote for ${c.label} gifts${band === 'any' ? '' : ` at ${bandDef.label} each`}.`,
            cart.length ? `Gifts you picked: ${cart.map(g => g.name).join(', ')}.` : '',
          ]
            .filter(Boolean)
            .join('\n'),
          attribution: getAttribution(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      track('generate_lead', {
        lead_type: 'quote',
        currency: 'INR',
        value: c.mid * bandDef.mid,
        quantity_band: c.key,
        budget_band: band,
        ad_group: page.key,
      })
      const ref = data.refCode || data.referenceCode || ''
      const qs = new URLSearchParams({ from: page.key, ...(ref ? { ref } : {}) })
      try {
        localStorage.setItem(LEAD_SENT_KEY, '1')
      } catch {}
      router.push(`${THANKS_PATH}?${qs}`)
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Something went wrong. Please try again.' })
      setSending(false)
    }
  }

  const fieldErr = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${uid}-${k}`} className="ye-err" role="alert">
        {errors[k]}
      </p>
    ) : null

  // A rough order value for the form, from the count and budget picked.
  const estimate = (() => {
    if (!countDef || band === 'any') return null
    const lo = countDef.low * bandDef.min
    const hi = Number.isFinite(countDef.high) && Number.isFinite(bandDef.max) ? countDef.high * bandDef.max : null
    if (!lo) return hi ? `Up to about ${inr(hi)}` : null
    return hi ? `About ${inr(lo)} to ${inr(hi)}` : `From about ${inr(lo)}`
  })()

  const faqs = faqsFor(page.season)
  const seasonWord = page.seasonName || 'this year'
  const heroPhoto = PHOTOS.hero[page.key] ?? null
  const sleeveText = (companyName || 'Your company').toUpperCase()

  const giftCard = (g: Gift, eager = false) => {
    const on = added.includes(g.id)
    return (
      <article key={g.id} className="ye-card">
        <button type="button" className="ye-card-img" onClick={() => openQv(g.id)} aria-label={`See what is inside: ${g.name}`}>
          <GiftImg gift={g} alt={g.name} lazy={!eager} />
        </button>
        <div className="ye-card-body">
          <p className="ye-card-kind">{kindLabel(g)}</p>
          <h3 className="ye-card-name">{g.name}</h3>
          <p className="ye-card-sum">{summary(g)}</p>
          <div className="ye-card-foot">
            <p className="ye-price">
              {inr(g.price)}
              <span> + GST</span>
            </p>
            <button type="button" className={`ye-add${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(g.id)}>
              {on ? <Check size={14} weight="bold" aria-hidden="true" /> : <Plus size={14} weight="bold" aria-hidden="true" />}
              {on ? 'Added' : 'Add'}
              <span className="ye-sr"> {g.name} to quote list</span>
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className={`ye${xmas ? ' ye--xmas' : ''}`}>
      {/* ── Strip ── */}
      <div className="ye-strip">
        {seasonal ? (
          <>
            {xmas ? 'Christmas orders close 23 Dec' : 'New Year orders close 29 Dec'}
            {left && !left.over ? (
              <>
                <span aria-hidden="true">·</span>
                <strong className="ye-num">{left.days === 0 ? 'Last day today' : `${left.days} ${left.days === 1 ? 'day' : 'days'} left`}</strong>
              </>
            ) : null}
          </>
        ) : (
          'We reply within 1 hour on business days. Quotes within 24 hours.'
        )}
      </div>

      {/* ── 1. Hero ── */}
      <section className="ye-hero">
        <header className="ye-nav">
          <img src="/mintbox-logo-white.webp" alt="MintBox" className="ye-logo" width={170} height={46} />
          <nav aria-label="Page" className="ye-nav-links">
            <a className="ye-dsk" href="#catalogue">Gifts</a>
            <a className="ye-dsk" href="#branding">Branding</a>
            <a className="ye-dsk" href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            <a className="ye-btn ye-btn--gold ye-btn--sm" href="#quote">
              Get a quote{cartLabel}
            </a>
          </nav>
        </header>
        <div className="ye-wrap ye-hero-grid">
          <div className="ye-hero-head">
            <p className="ye-eyebrow ye-eyebrow--light">
              {seasonal ? `${page.sleeveLabel} · Pan-India delivery` : 'Corporate gifting · Pan-India delivery'}
            </p>
            <h1 className="ye-serif ye-h1">{page.headline}</h1>
            <p className="ye-hero-lede">
              Hampers from {inr(minHamper)} and executive sets from {inr(minSet)} + GST, with your logo on the box.
              Minimum {MOQ} gifts.
            </p>
          </div>

          {heroPhoto ? (
            <figure className="ye-heroimg">
              <img src={heroPhoto.src} alt={`A MintBox gift box with ${companyName || 'your company'} on the sleeve`} fetchPriority="high" />
              <p
                className={`ye-serif ye-heroimg-name${companyName ? '' : ' is-empty'}`}
                aria-hidden="true"
                style={{
                  top: `${heroPhoto.sleeve.top}%`,
                  left: `${heroPhoto.sleeve.left}%`,
                  width: `${heroPhoto.sleeve.width}%`,
                  height: `${heroPhoto.sleeve.height}%`,
                }}
              >
                {sleeveText}
              </p>
            </figure>
          ) : (
            <div className="ye-box">
              <div className="ye-box-lid" aria-hidden="true">
                <span className="ye-box-ribbon" />
                <svg className="ye-bow" viewBox="0 0 120 54" width="96" height="44">
                  <path
                    d="M60 46C44 16 12 10 10 28s28 18 50 18zM60 46c16-30 48-36 50-18s-28 18-50 18z"
                    fill="none"
                    stroke="#C9A84C"
                    strokeWidth="9"
                    strokeLinejoin="round"
                  />
                  <circle cx="60" cy="46" r="8" fill="#C9A84C" />
                </svg>
                {xmas && (
                  <svg className="ye-sprig" viewBox="0 0 64 40" width="58" height="36">
                    <path d="M30 22C22 6 8 6 3 11c7 0 6 7 10 7-5 2 0 9-7 9 7 4 18 2 24-5z" fill="#2F7A4D" />
                    <path d="M34 22c8-16 22-16 27-11-7 0-6 7-10 7 5 2 0 9 7 9-7 4-18 2-24-5z" fill="#3E8E5E" />
                    <circle cx="29" cy="25" r="5" fill="#B02A3E" />
                    <circle cx="37" cy="26" r="5" fill="#9B2335" />
                    <circle cx="33" cy="18" r="4.5" fill="#C23B4E" />
                  </svg>
                )}
              </div>
              <div className="ye-box-body">
                <div className="ye-tray">
                  {heroPicks.map((g, i) => (
                    <button
                      key={g.id}
                      type="button"
                      className={`ye-tray-item${i === 0 ? ' ye-tray-item--main' : ''}`}
                      onClick={() => openQv(g.id)}
                      aria-label={`See what is inside: ${g.name}, ${inr(g.price)}`}
                    >
                      <GiftImg gift={g} lazy={false} />
                      <span className="ye-num ye-tray-price">{inr(g.price)}</span>
                    </button>
                  ))}
                </div>
                <div className="ye-sleeve">
                  <p className={`ye-serif ye-sleeve-name${companyName ? '' : ' is-empty'}`}>{sleeveText}</p>
                  <p className="ye-sleeve-line">{page.sleeveLabel}</p>
                </div>
              </div>
            </div>
          )}

          <div className="ye-hero-form">
            <label className="ye-hero-label">
              Type your company name to see it on the box
              <input
                className="ye-hname"
                type="text"
                maxLength={NAME_MAX}
                autoComplete="organization"
                placeholder="e.g. Northwind Labs"
                value={company}
                onChange={e => setCompany(e.target.value.slice(0, NAME_MAX))}
              />
            </label>
            <div className="ye-ctas">
              <a className="ye-btn ye-btn--gold ye-btn--lg" href="#quote">
                Get a quote in 24 hours
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </a>
              <WhatsAppLink className="ye-textlink ye-textlink--light" label="or WhatsApp us" where="hero" />
            </div>
            <p className="ye-proof">
              <span>
                <Star size={15} weight="fill" color="#E8C97A" aria-hidden="true" />
                <strong>{rating.toFixed(1)}</strong> on Google from {reviewCount} reviews
              </span>
              <span>Reply within 1 hour on business days</span>
            </p>
          </div>
        </div>
      </section>

      {/* ── 2. Facts and clients ── */}
      <section className="ye-facts" aria-label="At a glance">
        <ul className="ye-wrap ye-facts-list">
          <li>
            <strong className="ye-serif">Minimum {MOQ}</strong>
            <span>gifts per order</span>
          </li>
          <li>
            <strong className="ye-serif ye-num">From {inr(minAll)}</strong>
            <span>per gift, before GST</span>
          </li>
          <li>
            <strong className="ye-serif">24 hours</strong>
            <span>to a written quote</span>
          </li>
          <li>
            <strong className="ye-serif">48 hours</strong>
            <span>to a free logo mockup</span>
          </li>
          <li>
            <strong className="ye-serif ye-num">50 / 50</strong>
            <span>advance, then before dispatch</span>
          </li>
          <li>
            <strong className="ye-serif">GST invoice</strong>
            <span>and pan-India delivery</span>
          </li>
        </ul>
        <div className="ye-wrap ye-logos">
          <p>Gift orders for teams at</p>
          <ul>
            {CLIENTS.filter(c => c.name !== 'Quixta').map(c => (
              <li key={c.name}>
                <img src={c.src} alt={c.name} style={{ height: Math.round(c.h * 0.72) }} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 3. Catalogue ── */}
      <section id="catalogue" ref={catRef} className="ye-wrap ye-sec ye-anchor">
        <div className="ye-sec-head">
          <div className="ye-stack ye-stack--tight">
            <p className="ye-eyebrow">{browsing ? 'The full catalogue' : 'Our shortlist'}</p>
            <h2 className="ye-serif ye-h2">
              {browsing ? `All ${gifts.length} hampers and executive sets` : `Eight we would send ${page.seasonName ? `this ${seasonWord}` : 'this season'}`}
            </h2>
          </div>
          <p className="ye-muted">
            {browsing
              ? `Real photos and prices per gift before GST. Minimum ${MOQ} of any one. Add the ones you like and we quote the lot.`
              : `Picked from ${gifts.length} gifts in stock. Add the ones you like and we quote the lot, or tell us your budget and we pick for you.`}
          </p>
        </div>

        {!browsing ? (
          <>
            <div className="ye-grid">{featured.map(g => giftCard(g))}</div>
            <div className="ye-more ye-more--center">
              <button type="button" className="ye-btn ye-btn--outline" onClick={openCatalogue}>
                Browse all {gifts.length} gifts
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="ye-filters">
              <div role="group" aria-label="Gift type" className="ye-chips">
                {(
                  [
                    ['all', 'All', gifts.length],
                    ['hamper', 'Hampers', hamperCount],
                    ['set', 'Executive sets', setTotal],
                  ] as const
                ).map(([k, l, c]) => (
                  <Chip
                    key={k}
                    on={kind === k}
                    onClick={() => {
                      setKind(k)
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    {l} <span className="ye-chip-n">{c}</span>
                  </Chip>
                ))}
              </div>
              <label className="ye-select">
                <span className="ye-sr">Budget per gift</span>
                <select
                  value={band}
                  onChange={e => {
                    setBand(e.target.value)
                    setLimit(PAGE_SIZE)
                  }}
                >
                  {BANDS.map(b => (
                    <option key={b.key} value={b.key}>
                      {b.key === 'any' ? 'Any budget' : `${b.label} (${inKind.filter(g => inBand(g, b)).length})`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {list.length ? (
              <div className="ye-grid">{list.slice(0, limit).map(g => giftCard(g))}</div>
            ) : (
              <div className="ye-empty">
                <p className="ye-serif">Nothing in this budget yet</p>
                <p>Tell us your budget and we will build a box for it.</p>
                <a className="ye-btn ye-btn--green" href="#quote">
                  Ask for a custom box
                </a>
              </div>
            )}
            <div className="ye-more">
              <p className="ye-num ye-muted" aria-live="polite">
                Showing {Math.min(limit, list.length)} of {list.length}
              </p>
              {list.length > limit && (
                <button type="button" className="ye-btn ye-btn--outline" onClick={() => setLimit(l => l + PAGE_SIZE)}>
                  Show {Math.min(PAGE_SIZE, list.length - limit)} more
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {/* ── 4. Branding ── */}
      <section id="branding" className={`ye-band ye-anchor${PHOTOS.branding ? ' ye-band--photo' : ''}`}>
        {PHOTOS.branding && <img className="ye-band-img" src={PHOTOS.branding} alt="" loading="lazy" decoding="async" />}
        <div className="ye-wrap ye-band-in">
          <div className="ye-band-copy">
            <p className="ye-eyebrow ye-eyebrow--light">Branding included</p>
            <h2 className="ye-serif ye-h2 ye-h2--light">
              {companyName ? `${companyName}, on the sleeve, the card and the seal` : 'Your name on the sleeve, the card and the seal'}
            </h2>
            <p className="ye-on-dark">
              Every box carries your logo. You see a digital mockup first, and nothing goes into production until you
              approve it.
            </p>
            <ol className="ye-process">
              {STEPS.map(([t, d], i) => (
                <li key={t}>
                  <span className="ye-serif ye-num">{i + 1}</span>
                  <div>
                    <p>{t}</p>
                    <p>{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a className="ye-btn ye-btn--gold ye-self-start" href="#quote">
              Ask for a free mockup
            </a>
          </div>
          {!PHOTOS.branding && (
            <div className="ye-brand" role="img" aria-label="Your company name on a box sleeve, a note card and a wax seal">
              <div className="ye-brand-sleeve">
                <p className={`ye-serif${companyName ? '' : ' is-empty'}`}>{sleeveText}</p>
              </div>
              <div className="ye-brand-note">
                <p className="ye-serif">{xmas ? 'Wishing you a merry Christmas.' : 'Wishing you a wonderful year ahead.'}</p>
                <p>With thanks from {companyName || 'your company'}</p>
              </div>
              <div className="ye-brand-seal">
                <span className="ye-serif">{initials}</span>
              </div>
              <ul className="ye-brand-labels" aria-hidden="true">
                <li>Box sleeve</li>
                <li>Note card</li>
                <li>Wax seal</li>
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ── 5. Reviews ── */}
      <section className="ye-wrap ye-sec ye-reviews">
        <div className="ye-reviews-head">
          <p className="ye-serif ye-num ye-rating-n">{rating.toFixed(1)}</p>
          <div className="ye-stack ye-stack--tight">
            <p className="ye-stars" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
              {[0, 1, 2, 3, 4].map(i => (
                <Star key={i} size={18} weight="fill" color="#B8913A" aria-hidden="true" />
              ))}
            </p>
            <p>
              From {reviewCount} reviews on Google.{' '}
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="ye-link">
                Read them all
              </a>
            </p>
          </div>
        </div>
        <ul className="ye-review-list">
          {SHOWN_REVIEWS.map(i => REVIEWS[i]).map(([q, who]) => (
            <li key={who}>
              <blockquote>
                <p className="ye-serif">“{q}”</p>
                <footer>{who}, Google review</footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 6. Quote ── */}
      <section id="quote" ref={quoteRef} className="ye-quote-sec ye-anchor">
        <div className="ye-wrap ye-sec ye-split">
          <div className="ye-stack">
            <div className="ye-stack ye-stack--tight">
              <p className="ye-eyebrow">Request a quote</p>
              <h2 className="ye-serif ye-h2">Send your box for a quote</h2>
            </div>
            <p className="ye-body">
              Two short steps. We reply within 1 hour on business days and send options with a written quote within 24
              hours. No payment until you approve.
            </p>
            {seasonal && (
              <ul className="ye-dates">
                <li className={christmasOver ? 'is-past' : undefined}>
                  <span>Christmas</span>
                  <strong>{christmasOver ? 'Closed for this year' : 'Order by 23 Dec'}</strong>
                </li>
                <li>
                  <span>New Year</span>
                  <strong>Order by 29 Dec</strong>
                </li>
              </ul>
            )}
            <div className="ye-cart">
              <div className="ye-cart-head">
                <p>Your quote list</p>
                <p className="ye-num ye-muted">
                  {n} {n === 1 ? 'gift' : 'gifts'}
                </p>
              </div>
              {n ? (
                <ul className="ye-cart-list">
                  {cart.map(g => (
                    <li key={g.id}>
                      <GiftImg gift={g} />
                      <span className="ye-cart-name">{g.name}</span>
                      <span className="ye-num ye-cart-price">{inr(g.price)}</span>
                      <button type="button" className="ye-icon-btn" onClick={() => toggle(g.id)} aria-label={`Remove ${g.name}`}>
                        <X size={14} weight="bold" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ye-cart-empty">
                  Nothing added yet. Leave it empty and we will pick for your budget, or{' '}
                  <a href="#catalogue" className="ye-link">
                    add gifts from the shortlist
                  </a>
                  .
                </p>
              )}
            </div>
          </div>

          <form className="ye-form" onSubmit={submit} noValidate aria-label="Request a quote">
            <div className="ye-stack ye-stack--tight">
              <p className="ye-serif ye-form-title">
                {step === 2
                  ? 'Where should we send it?'
                  : n
                    ? `Quote for ${n} ${n === 1 ? 'gift' : 'gifts'} from your list`
                    : 'Tell us what you need'}
              </p>
              <div className="ye-progress">
                <div className="ye-progress-bar">
                  <div style={{ transform: `scaleX(${step === 1 ? 0.5 : 1})` }} />
                </div>
                <span className="ye-num" aria-live="polite">
                  Step {step} of 2
                </span>
              </div>
            </div>

            {step === 1 ? (
              <div className="ye-stack" key="s1">
                <fieldset className="ye-fs" aria-describedby={errors.count ? `${uid}-count` : undefined}>
                  <legend className="ye-legend">How many gifts?</legend>
                  <div className="ye-chips">
                    {COUNTS.map(c => (
                      <Chip
                        key={c.key}
                        on={count === c.key}
                        onClick={() => {
                          setCount(c.key)
                          setErrors({})
                        }}
                      >
                        {c.label}
                      </Chip>
                    ))}
                  </div>
                  {fieldErr('count')}
                </fieldset>
                <fieldset className="ye-fs">
                  <legend className="ye-legend">Budget per gift, before GST</legend>
                  <div className="ye-chips">
                    {BANDS.map(b => (
                      <Chip key={b.key} on={band === b.key} onClick={() => setBand(b.key)}>
                        {b.label}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                {estimate && (
                  <p className="ye-estimate ye-num" aria-live="polite">
                    {estimate} + GST for the order. 50% to confirm, 50% before dispatch.
                  </p>
                )}
                {!seasonal && (
                  <fieldset className="ye-fs">
                    <legend className="ye-legend">Occasion</legend>
                    <div className="ye-chips">
                      {OCCASIONS.map(o => (
                        <Chip key={o.label} on={occ === o.label} onClick={() => setOcc(o.label)}>
                          {o.label}
                        </Chip>
                      ))}
                    </div>
                  </fieldset>
                )}
                <label className="ye-field">
                  <span className="ye-legend">
                    Needed by <span className="ye-optional">optional</span>
                  </span>
                  <input className="ye-input" type="date" value={needBy} onChange={e => setNeedBy(e.target.value)} />
                </label>
                <button type="submit" className="ye-btn ye-btn--green ye-btn--block">
                  Next: your details
                </button>
                <p className="ye-small">
                  Fewer than {MOQ} gifts?{' '}
                  <a
                    href={whatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ye-link"
                    onClick={() => track('whatsapp_click', { location: 'form' })}
                  >
                    Message us on WhatsApp
                  </a>
                </p>
              </div>
            ) : (
              <div className="ye-stack ye-stack--form" key="s2">
                <button type="button" className="ye-back" onClick={() => setStep(1)}>
                  <ArrowLeft size={14} weight="bold" aria-hidden="true" />
                  {countDef?.label} gifts, {bandDef.key === 'any' ? 'any budget' : `${bandDef.label} each`}
                </button>
                <label className="ye-field">
                  <span className="ye-legend">Your name</span>
                  <input
                    ref={nameRef}
                    className="ye-input"
                    autoComplete="name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? `${uid}-name` : undefined}
                  />
                  {fieldErr('name')}
                </label>
                <label className="ye-field">
                  <span className="ye-legend">Work email</span>
                  <input
                    className="ye-input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? `${uid}-email` : undefined}
                  />
                  {fieldErr('email')}
                </label>
                <div className="ye-two">
                  <label className="ye-field">
                    <span className="ye-legend">Mobile or WhatsApp</span>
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
                    {fieldErr('phone')}
                  </label>
                  <label className="ye-field">
                    <span className="ye-legend">
                      Company <span className="ye-optional">optional</span>
                    </span>
                    <input
                      className="ye-input"
                      autoComplete="organization"
                      maxLength={NAME_MAX}
                      value={company}
                      onChange={e => setCompany(e.target.value.slice(0, NAME_MAX))}
                    />
                  </label>
                </div>
                <div className="ye-trap" aria-hidden="true">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} />
                  </label>
                </div>
                {errors.form && (
                  <p className="ye-err" role="alert">
                    {errors.form}
                  </p>
                )}
                <button type="submit" className="ye-btn ye-btn--green ye-btn--block" disabled={sending}>
                  {sending ? 'Sending…' : 'Send for a quote'}
                </button>
              </div>
            )}
            <div className="ye-form-trust">
              <span>
                <Star size={14} weight="fill" color="#B8913A" aria-hidden="true" />
                {rating.toFixed(1)} on Google
              </span>
              <span>Reply within 1 hour</span>
              <span>No spam, no payment until you approve</span>
            </div>
          </form>
        </div>
      </section>

      {/* ── 7. FAQ ── */}
      <section id="faq" className="ye-wrap ye-sec ye-faq">
        <div className="ye-faq-head">
          <h2 className="ye-serif ye-h2">Questions buyers ask</h2>
          <p className="ye-muted">
            Something else? Call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </div>
        <div className="ye-faq-list">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={14} weight="bold" className="ye-faq-plus" aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Closing and footer ── */}
      <footer className="ye-footer">
        <div className="ye-wrap ye-closing">
          <h2 className="ye-serif ye-closing-title">
            {companyName ? `Ready to see ${companyName} on the box?` : page.closingDefault}
          </h2>
          <div className="ye-stack ye-stack--tight">
            <p className="ye-on-dark">
              {seasonal && left && !left.over
                ? `${xmas ? 'Christmas' : 'New Year'} orders close in ${left.days} ${left.days === 1 ? 'day' : 'days'}. We reply within 1 hour on business days.`
                : 'We reply within 1 hour on business days, with a quote within 24 hours.'}
            </p>
            <div className="ye-ctas">
              <a className="ye-btn ye-btn--gold ye-btn--lg" href="#quote">
                Get a quote
              </a>
              <WhatsAppLink className="ye-textlink ye-textlink--light" label="or WhatsApp us" where="closing" />
            </div>
          </div>
        </div>
        <div className="ye-wrap ye-footer-in">
          <img src="/mintbox-logo-white.webp" alt="MintBox" width={140} height={38} loading="lazy" />
          <p>
            MintBox, 2nd Floor, Sobha Alexander Plaza, 16/2 Commissariat Rd, Ashok Nagar, Bengaluru 560025. GSTIN {GSTIN}.
          </p>
          <p>
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> · <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <br />
            <a href="/privacy" className="ye-gold">
              Privacy
            </a>{' '}
            and{' '}
            <a href="/terms" className="ye-gold">
              Terms
            </a>
          </p>
        </div>
      </footer>

      {/* ── Quick view ── */}
      {qvGift && (
        <div className="ye-scrim">
          <button type="button" className="ye-scrim-close" onClick={() => setQv(null)} aria-label="Close gift details" tabIndex={-1} />
          <div className="ye-drawer" role="dialog" aria-modal="true" aria-labelledby={`${uid}-qv`}>
            <div className="ye-drawer-scroll">
              <button ref={qvClose} type="button" className="ye-icon-btn ye-icon-btn--lg ye-self-end" onClick={() => setQv(null)} aria-label="Close">
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
              <div className="ye-drawer-img">
                <GiftImg gift={qvGift} alt={qvGift.name} lazy={false} />
              </div>
              <p className="ye-card-kind">{kindLabel(qvGift)}</p>
              <h3 id={`${uid}-qv`} className="ye-serif ye-drawer-name">
                {qvGift.name}
              </h3>
              {qvGift.description && <p className="ye-body">{qvGift.description}</p>}
              {qvGift.features.length > 0 && (
                <>
                  <p className="ye-legend">What’s included</p>
                  <ul className="ye-drawer-items">
                    {qvGift.features.map(f => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </>
              )}
              <p className="ye-small">Your logo on the sleeve, note card or seal, with a free digital mockup within 48 hours.</p>
            </div>
            <div className="ye-drawer-foot">
              <p className="ye-price ye-price--lg">
                {inr(qvGift.price)}
                <span> per gift + GST · minimum {MOQ}</span>
              </p>
              <button type="button" className="ye-btn ye-btn--green ye-btn--block" onClick={() => toggle(qvGift.id)}>
                {added.includes(qvGift.id) ? 'Remove from quote list' : 'Add to quote list'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ExitIntent
        page={page}
        gifts={gifts}
        company={company}
        setCompany={setCompany}
        suppressed={qv !== null || step === 2 || sending}
      />

      {/* ── Quote list pill (desktop) and bottom bar (phones) ── */}
      {n > 0 && !quoteOnScreen && (
        <a className="ye-stub" href="#quote">
          <span className="ye-stub-n ye-num">{n}</span>
          {n === 1 ? 'gift' : 'gifts'} in your quote list
          <span className="ye-stub-cta">
            Review
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </span>
        </a>
      )}
      <div className={`ye-mbar${quoteOnScreen ? ' is-hidden' : ''}`}>
        <a href="#quote" className="ye-btn ye-btn--green">
          Get a quote{cartLabel}
        </a>
        <WhatsAppLink className="ye-btn ye-btn--outline" label="WhatsApp" where="mobile_bar" />
      </div>
    </div>
  )
}
