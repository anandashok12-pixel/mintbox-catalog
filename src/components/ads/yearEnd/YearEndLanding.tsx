'use client'

/* eslint-disable @next/next/no-img-element -- product photos are 600px Blob
   thumbnails made for cards (see src/lib/cardImage.ts); running them through
   next/image would spend the image-optimisation quota for nothing. */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CaretLeft, CaretRight, Check, Plus, Star, WhatsappLogo, X } from '@phosphor-icons/react'
import { getAttribution } from '@/lib/attribution'
import { isValidPhone } from '@/lib/phone'
import { CLIENTS } from '@/components/content/ClientLogos'
import { track } from '../track'
import {
  BANDS,
  COUNTS,
  DEADLINES,
  EMAIL,
  GSTIN,
  MAPS_URL,
  MONTHS,
  MOQ,
  OCCASIONS,
  OCCASION_TILES,
  PHONE_DISPLAY,
  PHONE_HREF,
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
const CALC_PRICES = [500, 750, 1250, 2000, 3000]

const FINDER: Array<{ key: 'who' | 'bud' | 'vibe'; title: string; opts: string[] }> = [
  { key: 'who', title: 'Who are you gifting?', opts: ['Our team', 'Clients', 'Leadership'] },
  { key: 'bud', title: 'Budget per gift?', opts: ['Under ₹750', '₹750 to 2,000', '₹2,000+'] },
  { key: 'vibe', title: 'What should it feel like?', opts: ['Gourmet', 'Wellness', 'Tech', 'Eco-friendly'] },
]
const VIBES: Record<string, RegExp> = {
  Gourmet: /chocolate|cookie|dry fruit|almond|cashew|pista|nut|tea|coffee|honey|snack|sweet|ferrero|truffle|dates|gourmet|treat/,
  Wellness: /candle|aroma|diffuser|wellness|spa|plant|yoga|herbal|essential oil|bath|green tea|incense|soap/,
  Tech: /speaker|earbud|charger|power bank|wireless|usb|bluetooth|smart|tech|lamp|mouse|headphone|neckband|hub/,
  'Eco-friendly': /bamboo|cork|eco|jute|seed|wooden|wood|plantable|recycled|husk|terracotta|organic/,
}
const FINDER_BUDGET: Record<string, [number, number]> = {
  'Under ₹750': [0, 750],
  '₹750 to 2,000': [750, 2000],
  '₹2,000+': [2000, Infinity],
}

const inBand = (g: Gift, b: Band) => g.price >= b.min && g.price < b.max
const kindLabel = (g: Gift) => (g.kind === 'hamper' ? 'Hamper' : 'Executive set')
const summary = (g: Gift) => (g.features.length ? g.features.slice(0, 3).join(', ') : g.description)

/** Deterministic 0..1 noise, so snowflakes render the same on server and client. */
function noise(i: number, k: number) {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}
function flakes(count: number, dur: number) {
  return Array.from({ length: count }, (_, i) => {
    const size = 2 + Math.round(noise(i, 1) * 4)
    return {
      left: `${(noise(i, 2) * 100).toFixed(1)}%`,
      width: size,
      height: size,
      opacity: +(0.35 + noise(i, 3) * 0.4).toFixed(2),
      animationDuration: `${(dur * 0.6 + noise(i, 4) * dur * 0.6).toFixed(1)}s`,
      animationDelay: `-${(noise(i, 5) * dur).toFixed(1)}s`,
    }
  })
}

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

function Chip({
  on,
  onClick,
  dark,
  children,
}: {
  on: boolean
  onClick: () => void
  dark?: boolean
  children: React.ReactNode
}) {
  return (
    <button type="button" className={`ye-chip${dark ? ' ye-chip--dark' : ''}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  )
}

function WhatsAppButton({ className, label = 'WhatsApp us', where }: { className: string; label?: string; where: string }) {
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

function useCountdown(target: string | null) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!target) return
    // Starts after hydration (the server cannot know the visitor's clock).
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const t = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [target])
  if (!target || now === null) return null
  const ms = Math.max(0, new Date(target).getTime() - now)
  const p2 = (v: number) => String(v).padStart(2, '0')
  return {
    days: Math.floor(ms / 864e5),
    h: p2(Math.floor(ms / 36e5) % 24),
    m: p2(Math.floor(ms / 6e4) % 60),
    s: p2(Math.floor(ms / 1e3) % 60),
    over: ms === 0,
  }
}

export default function YearEndLanding({ page, gifts, rating, reviewCount }: Props) {
  const router = useRouter()
  const uid = useId()
  const xmas = page.season === 'christmas'
  const seasonal = page.season !== null
  const deadline = page.season ? DEADLINES[page.season] : null
  const cd = useCountdown(deadline)
  const christmasOver = useCountdown(seasonal ? DEADLINES.christmas : null)?.over ?? false

  // Shared state: the company name and budget drive the hero box, the
  // catalogue filter, the branding preview and the quote form together.
  const [company, setCompany] = useState('')
  const [band, setBand] = useState('any')
  const [kind, setKind] = useState<'all' | 'hamper' | 'set'>('all')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [added, setAdded] = useState<number[]>([])
  const [qv, setQv] = useState<number | null>(null)
  const [finder, setFinder] = useState<Partial<Record<'who' | 'bud' | 'vibe', string>>>({})
  const [calcGifts, setCalcGifts] = useState(50)
  const [calcPrice, setCalcPrice] = useState(1250)
  const [rv, setRv] = useState(0)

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

  const byId = useMemo(() => new Map(gifts.map(g => [g.id, g])), [gifts])
  const bandDef = BANDS.find(b => b.key === band) ?? BANDS[0]
  const companyName = company.trim()
  const initials = companyName
    ? companyName.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
    : 'MB'

  const toggle = useCallback((id: number) => {
    setAdded(a => (a.includes(id) ? a.filter(x => x !== id) : [...a, id]))
  }, [])

  // Hero tray: six photographed gifts spread across the chosen budget,
  // hampers and sets interleaved, shown cheapest first.
  const tray = useMemo(() => {
    const pool = gifts.filter(g => (g.img || g.imgFull) && inBand(g, bandDef))
    const hs = pool.filter(g => g.kind === 'hamper')
    const es = pool.filter(g => g.kind === 'set')
    const mix: Gift[] = []
    for (let i = 0; i < Math.max(hs.length, es.length); i++) {
      if (hs[i]) mix.push(hs[i])
      if (es[i]) mix.push(es[i])
    }
    const spread = mix.length <= 6 ? mix : [0, 1, 2, 3, 4, 5].map(i => mix[Math.round((i * (mix.length - 1)) / 5)])
    return spread.slice().sort((a, b) => a.price - b.price)
  }, [gifts, bandDef])

  const inKind = useMemo(() => gifts.filter(g => kind === 'all' || g.kind === kind), [gifts, kind])
  const list = useMemo(() => inKind.filter(g => inBand(g, bandDef)), [inKind, bandDef])
  const hamperCount = gifts.filter(g => g.kind === 'hamper').length
  const setCount_ = gifts.length - hamperCount
  // Starting prices come from the live catalogue; the fallbacks only show if the CMS query failed.
  const cheapest = (k: Gift['kind'], fallback: number) => {
    const v = Math.min(...gifts.filter(g => g.kind === k).map(g => g.price))
    return Number.isFinite(v) ? v : fallback
  }
  const minHamper = cheapest('hamper', 280)
  const minSet = cheapest('set', 350)
  const minAll = Math.min(minHamper, minSet)

  const picks = useMemo(() => {
    if (!finder.who || !finder.bud || !finder.vibe) return null
    const [lo, hi] = FINDER_BUDGET[finder.bud]
    const re = VIBES[finder.vibe]
    const text = (g: Gift) => `${g.name} ${g.description} ${g.features.join(' ')}`.toLowerCase()
    const inB = gifts.filter(g => (g.img || g.imgFull) && g.price >= lo && g.price < hi)
    const pref =
      finder.who === 'Leadership'
        ? inB.slice().sort((a, b) => b.price - a.price)
        : finder.who === 'Clients'
          ? inB.slice().sort((a, b) => Number(a.kind === 'set') - Number(b.kind === 'set') || b.price - a.price)
          : inB
    const hit = pref.filter(g => re.test(text(g)))
    return hit.concat(pref.filter(g => !re.test(text(g)))).slice(0, 3)
  }, [finder, gifts])

  const cart = added.map(id => byId.get(id)).filter((g): g is Gift => !!g)
  const n = cart.length
  const cartLabel = n ? ` (${n})` : ''
  const qvGift = qv !== null ? byId.get(qv) ?? null : null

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

    const c = COUNTS.find(x => x.key === count)!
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

  const review = REVIEWS[rv % REVIEWS.length]
  const total = calcGifts * calcPrice
  const faqs = faqsFor(page.season)
  const ribbon = xmas ? 'var(--ye-red)' : 'var(--gold)'
  const heroFlakes = useMemo(() => (xmas ? flakes(26, 14) : []), [xmas])
  const closeFlakes = useMemo(() => (xmas ? flakes(16, 10) : []), [xmas])

  const bandChips = (dark: boolean, counts?: boolean) =>
    BANDS.map(b => (
      <Chip
        key={b.key}
        dark={dark}
        on={band === b.key}
        onClick={() => {
          setBand(b.key)
          setLimit(PAGE_SIZE)
        }}
      >
        {b.label}
        {counts && b.key !== 'any' ? ` (${inKind.filter(g => inBand(g, b)).length})` : ''}
      </Chip>
    ))

  const giftCard = (g: Gift) => {
    const on = added.includes(g.id)
    return (
      <article key={g.id} className="ye-card">
        <button type="button" className="ye-plate ye-card-img" onClick={() => openQv(g.id)} aria-label={`See what is inside: ${g.name}`}>
          <GiftImg gift={g} alt={g.name} />
          <span className={`ye-tag ye-tag--${g.kind}`}>{kindLabel(g)}</span>
        </button>
        <div className="ye-card-body">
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
      {seasonal ? (
        <div className="ye-strip">
          <span>{xmas ? 'Christmas orders close 23 Dec.' : 'New Year orders close 29 Dec.'} Time left:</span>
          <span className="ye-num ye-strip-cd" aria-live="off">
            {cd ? `${cd.days}d ${cd.h}h ${cd.m}m ${cd.s}s` : ' '}
          </span>
        </div>
      ) : (
        <div className="ye-strip">We reply within 1 hour on business days. Quotes within 24 hours.</div>
      )}

      {/* ── Hero ── */}
      <section className="ye-hero">
        {heroFlakes.map((s, i) => (
          <div key={i} className="ye-flake" aria-hidden="true" style={s} />
        ))}
        <header className="ye-nav">
          <img src="/mintbox-logo-white.webp" alt="MintBox" className="ye-logo" width={170} height={46} />
          <nav aria-label="Page" className="ye-nav-links">
            <a className="ye-dsk" href="#catalogue">Catalogue</a>
            <a className="ye-dsk" href="#how">How it works</a>
            <a className="ye-dsk" href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            <a className="ye-btn ye-btn--gold ye-btn--sm" href="#quote">
              Get a quote{cartLabel}
            </a>
          </nav>
        </header>
        <div className="ye-wrap ye-hero-grid">
          <div className="ye-hero-copy">
            <h1 className="ye-serif ye-h1">{page.headline}</h1>
            <p className="ye-hero-lede">
              Hampers from {inr(minHamper)} and executive sets from {inr(minSet)}, each branded with your logo. Type your
              company and watch it land on the box.
            </p>
            <label className="ye-hero-label">
              Your company name
              <input
                className="ye-hname"
                type="text"
                maxLength={26}
                autoComplete="organization"
                placeholder="e.g. Northwind Labs"
                value={company}
                onChange={e => setCompany(e.target.value.slice(0, 26))}
              />
            </label>
            <fieldset className="ye-fs">
              <legend className="ye-hero-label">Budget per gift</legend>
              <div className="ye-chips">{bandChips(true)}</div>
            </fieldset>
            <div className="ye-ctas">
              <a className="ye-btn ye-btn--gold ye-btn--lg" href="#quote">
                Get a quote in 24 hours
              </a>
              <WhatsAppButton className="ye-btn ye-btn--ghost ye-btn--lg" where="hero" />
            </div>
            <p className="ye-proof">
              <span>
                <Star size={16} weight="fill" color="#E8C97A" aria-hidden="true" />
                <strong>{rating.toFixed(1)}</strong> on Google, {reviewCount} reviews
              </span>
              <span>Minimum {MOQ} gifts</span>
              <span>Reply within 1 hour on business days</span>
            </p>
          </div>

          <div className="ye-box">
            <div className="ye-lid" aria-hidden="true">
              <div className="ye-lid-ribbon" style={{ background: ribbon }} />
              <svg className="ye-bow" viewBox="0 0 120 54" width="120" height="54">
                <path
                  d="M60 46C44 16 12 10 10 28s28 18 50 18zM60 46c16-30 48-36 50-18s-28 18-50 18z"
                  fill="none"
                  stroke={xmas ? '#9B2335' : '#C9A84C'}
                  strokeWidth="9"
                  strokeLinejoin="round"
                />
                <circle cx="60" cy="46" r="8" fill={xmas ? '#9B2335' : '#C9A84C'} />
              </svg>
              {xmas && (
                <svg className="ye-sprig" viewBox="0 0 64 40" width="64" height="40">
                  <path d="M30 22C22 6 8 6 3 11c7 0 6 7 10 7-5 2 0 9-7 9 7 4 18 2 24-5z" fill="#2F7A4D" />
                  <path d="M34 22c8-16 22-16 27-11-7 0-6 7-10 7 5 2 0 9 7 9-7 4-18 2-24-5z" fill="#3E8E5E" />
                  <circle cx="29" cy="25" r="5" fill="#B02A3E" />
                  <circle cx="37" cy="26" r="5" fill="#9B2335" />
                  <circle cx="33" cy="18" r="4.5" fill="#C23B4E" />
                </svg>
              )}
            </div>
            <div className="ye-box-body">
              <div className="ye-tray" key={band}>
                {tray.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    className="ye-plate ye-tray-plate"
                    onClick={() => openQv(g.id)}
                    aria-label={`See what is inside: ${g.name}, ${inr(g.price)}`}
                  >
                    <GiftImg gift={g} lazy={false} />
                    <span className="ye-num ye-tray-price">{inr(g.price)}</span>
                  </button>
                ))}
              </div>
              <div className="ye-sleeve">
                <p className={`ye-serif ye-sleeve-name${companyName ? '' : ' is-empty'}`}>
                  {(companyName || 'Your company').toUpperCase()}
                </p>
                <p className="ye-sleeve-line">
                  {page.sleeveLabel} · {band === 'any' ? `gifts from ${inr(minAll)}` : `${bandDef.label} per gift`}
                </p>
              </div>
            </div>
            <p className="ye-box-hint">Tap a gift in the box to see what is inside.</p>
          </div>
        </div>
      </section>

      {/* ── Clients ── */}
      <section className="ye-logos" aria-label="Clients">
        <p>Gift orders for teams at</p>
        <ul>
          {CLIENTS.filter(c => c.name !== 'Quixta').map(c => (
            <li key={c.name}>
              <img src={c.src} alt={c.name} style={{ height: Math.min(c.h, 30) }} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </section>

      {/* ── Catalogue ── */}
      <section id="catalogue" className="ye-wrap ye-sec ye-anchor">
        <div className="ye-sec-head">
          <h2 className="ye-serif ye-h2">
            Open the box: every {page.seasonName ? `${page.seasonName} ` : ''}hamper and executive set
          </h2>
          <p className="ye-muted">
            Every gift below is from our live catalogue, with real photos and prices per gift before GST. Minimum {MOQ} of
            any one. Add the ones you like and we quote the lot.
          </p>
        </div>
        <div className="ye-filters">
          <div role="group" aria-label="Gift type" className="ye-chips">
            {(
              [
                ['all', 'All gifts', gifts.length],
                ['hamper', 'Hampers', hamperCount],
                ['set', 'Executive sets', setCount_],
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
                {l} ({c})
              </Chip>
            ))}
          </div>
          <div role="group" aria-label="Budget per gift" className="ye-chips">
            {bandChips(false, true)}
          </div>
        </div>
        {list.length ? (
          <div className="ye-grid">{list.slice(0, limit).map(giftCard)}</div>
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
            Showing {Math.min(limit, list.length)} of {list.length}{' '}
            {kind === 'hamper' ? 'hampers' : kind === 'set' ? 'executive sets' : 'gifts'}
          </p>
          {list.length > limit && (
            <button type="button" className="ye-btn ye-btn--green" onClick={() => setLimit(l => l + PAGE_SIZE)}>
              Show {Math.min(PAGE_SIZE, list.length - limit)} more
            </button>
          )}
        </div>
      </section>

      {/* ── Finder ── */}
      <section className="ye-finder">
        <div className="ye-wrap ye-sec ye-split">
          <div className="ye-stack">
            <div className="ye-stack ye-stack--tight">
              <h2 className="ye-serif ye-h2">Still deciding? Three taps.</h2>
              <p className="ye-body">
                Answer three questions and we pack a shortlist from the catalogue for your people and your budget.
              </p>
            </div>
            {FINDER.map(q => (
              <fieldset key={q.key} className="ye-fs">
                <legend className="ye-legend">{q.title}</legend>
                <div className="ye-chips">
                  {q.opts.map(o => (
                    <Chip key={o} on={finder[q.key] === o} onClick={() => setFinder(f => ({ ...f, [q.key]: o }))}>
                      {o}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="ye-shortlist" aria-live="polite">
            <div className="ye-shortlist-in">
              <p className="ye-serif ye-shortlist-title">
                {!picks
                  ? 'Your shortlist appears here.'
                  : picks.length
                    ? `${picks.length} ${finder.vibe!.toLowerCase()} picks for your ${finder.who!.toLowerCase().replace('our ', '')}, ${finder.bud!.toLowerCase()}`
                    : 'Nothing in that budget yet. Tell us what you need and we will build a box.'}
              </p>
              <div className="ye-shortlist-grid">
                {picks && picks.length
                  ? picks.map(g => (
                      <button key={g.id} type="button" className="ye-plate ye-pick" onClick={() => openQv(g.id)} aria-label={`See what is inside: ${g.name}`}>
                        <GiftImg gift={g} />
                        <span className="ye-pick-name">{g.name}</span>
                        <span className="ye-num ye-pick-price">{inr(g.price)}</span>
                      </button>
                    ))
                  : [0, 1, 2].map(i => <div key={i} className="ye-ghost" aria-hidden="true" />)}
              </div>
              {picks && picks.length > 0 && (
                <button
                  type="button"
                  className="ye-btn ye-btn--green ye-self-start"
                  onClick={() => setAdded(a => [...a, ...picks.map(g => g.id).filter(id => !a.includes(id))])}
                >
                  {picks.every(g => added.includes(g.id)) ? 'Added to your quote list' : 'Add these to my quote list'}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Quote ── */}
      <section id="quote" className="ye-wrap ye-sec ye-split ye-anchor">
        <div className="ye-stack">
          <h2 className="ye-serif ye-h2">Send your box for a quote</h2>
          <p className="ye-body">
            We reply within 1 hour on business days and send options with a clear quote within 24 hours. 50% advance, 50%
            before dispatch, with a GST invoice.
          </p>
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
              <div className="ye-cart-empty">
                <p>Nothing added yet. Add gifts from the catalogue, or leave it empty and we will pick for your budget.</p>
                <a href="#catalogue" className="ye-link">
                  Browse the catalogue
                </a>
              </div>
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
                <legend className="ye-legend">Budget per gift</legend>
                <div className="ye-chips">{bandChips(false)}</div>
              </fieldset>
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
                <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="ye-link" onClick={() => track('whatsapp_click', { location: 'form' })}>
                  Message us on WhatsApp
                </a>
              </p>
            </div>
          ) : (
            <div className="ye-stack ye-stack--form" key="s2">
              <button type="button" className="ye-back" onClick={() => setStep(1)}>
                <ArrowLeft size={14} weight="bold" aria-hidden="true" />
                {COUNTS.find(c => c.key === count)?.label} gifts, {bandDef.key === 'any' ? 'any budget' : `${bandDef.label} each`}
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
                    value={company}
                    onChange={e => setCompany(e.target.value.slice(0, 26))}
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
          <p className="ye-small">No spam. We only use your details for this quote. No payment until you approve it.</p>
        </form>
      </section>

      {/* ── Steps ── */}
      <section id="how" className="ye-steps ye-anchor">
        <div className="ye-wrap ye-sec">
          <h2 className="ye-serif ye-h2 ye-h2--narrow">From enquiry to doorstep in four steps</h2>
          <ol className="ye-steps-list">
            {STEPS.map(([t, d], i) => (
              <li key={t} className={i === 3 ? 'is-last' : undefined}>
                <span className="ye-serif ye-num ye-step-n">{i + 1}</span>
                <p className="ye-step-t">{t}</p>
                <p className="ye-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Branding ── */}
      <section className="ye-wrap ye-sec ye-split ye-split--center">
        <div className="ye-stack ye-narrow">
          <h2 className="ye-serif ye-h2">{companyName ? `${companyName}, printed three ways` : 'Your name, printed three ways'}</h2>
          <p className="ye-body">
            On the sleeve, the note card and the seal. You get a digital mockup within 48 hours, and nothing goes into
            production until you approve it.
          </p>
          <a href="#quote" className="ye-link">
            Ask for a free mockup
          </a>
        </div>
        <div className="ye-brand" role="img" aria-label="Examples of your company name on a box sleeve, a note card and a ribbon seal">
          <div className="ye-brand-sleeve">
            <p className={`ye-serif${companyName ? '' : ' is-empty'}`}>{(companyName || 'Your company').toUpperCase()}</p>
            <span>Box sleeve</span>
          </div>
          <div className="ye-brand-note">
            <p className="ye-serif">
              {xmas ? 'Wishing you a merry Christmas.' : 'Wishing you a wonderful year ahead.'}
            </p>
            <p>With thanks from {companyName || 'your company'}</p>
            <span>Printed note card</span>
          </div>
          <div className="ye-brand-seal">
            <span className="ye-serif">{initials}</span>
            <small>Ribbon seal</small>
          </div>
        </div>
      </section>

      {/* ── Budget calculator ── */}
      <section className="ye-calc">
        <div className="ye-wrap ye-sec ye-split ye-split--center">
          <div className="ye-stack">
            <h2 className="ye-serif ye-h2">Plan the budget in ten seconds</h2>
            <label className="ye-calc-count">
              Number of gifts
              <span className="ye-serif ye-num">{calcGifts}</span>
              <input
                type="range"
                min={MOQ}
                max={500}
                step={5}
                value={calcGifts}
                onChange={e => setCalcGifts(Number(e.target.value))}
              />
            </label>
            <fieldset className="ye-fs">
              <legend className="ye-calc-legend">Budget per gift</legend>
              <div className="ye-chips">
                {CALC_PRICES.map(v => (
                  <Chip key={v} dark on={calcPrice === v} onClick={() => setCalcPrice(v)}>
                    {inr(v)}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="ye-slip" aria-live="polite">
            <div className="ye-slip-total">
              <span>Estimated order value</span>
              <span className="ye-serif ye-num">{inr(total)}</span>
            </div>
            <div className="ye-slip-row ye-num">
              <span>
                {calcGifts} gifts × {inr(calcPrice)}
              </span>
              <span>{inr(total)}</span>
            </div>
            <div className="ye-slip-row ye-num">
              <span>Advance to confirm (50%)</span>
              <strong>{inr(Math.round(total / 2))}</strong>
            </div>
            <div className="ye-slip-row ye-num">
              <span>Balance before dispatch</span>
              <strong>{inr(total - Math.round(total / 2))}</strong>
            </div>
            <div className="ye-slip-row">
              <span>Logo mockup</span>
              <strong className="ye-green">Free</strong>
            </div>
            <p className="ye-small">Before GST. Delivery is quoted with your order.</p>
            <a className="ye-btn ye-btn--green ye-btn--block" href="#quote">
              Get a quote for {calcGifts} gifts
            </a>
          </div>
        </div>
      </section>

      {/* ── Deadlines (seasonal) or the gifting year (generic) ── */}
      {seasonal ? (
        <section className="ye-wrap ye-sec">
          <h2 className="ye-serif ye-h2 ye-mb">Order-by dates</h2>
          <div className="ye-tags">
            <div className={`ye-tagcard ye-tagcard--red${christmasOver ? ' is-past' : ''}`}>
              <p className="ye-tagcard-name">Christmas</p>
              <p className="ye-serif ye-tagcard-date">Order by 23 Dec</p>
              <p className="ye-tagcard-note">{christmasOver ? 'Closed for this year' : 'For delivery before Christmas'}</p>
            </div>
            <div className="ye-tagcard ye-tagcard--green">
              <p className="ye-tagcard-name">New Year</p>
              <p className="ye-serif ye-tagcard-date">Order by 29 Dec</p>
              <p className="ye-tagcard-note">Last day for New Year orders</p>
            </div>
          </div>
          <p className="ye-body ye-mt">
            Sending outside Bangalore? Tell us the cities and we will confirm production and delivery dates in your quote.
          </p>
        </section>
      ) : (
        <>
          <section className="ye-wrap ye-sec ye-sec--tight-bottom">
            <h2 className="ye-serif ye-h2 ye-mb">One gifting partner for the whole year</h2>
            <div className="ye-occ-row">
              {OCCASION_TILES.map((t, i) => (
                <a
                  key={t.label}
                  href="#quote"
                  className={`ye-occ ye-occ--${i % 3}`}
                  onClick={() => setOcc(t.occasion)}
                >
                  <span className="ye-occ-when">{t.when}</span>
                  <span className="ye-serif ye-occ-label">{t.label}</span>
                  <span className="ye-occ-cta">Use for my quote</span>
                </a>
              ))}
            </div>
          </section>
          <section className="ye-calc ye-year">
            <div className="ye-wrap ye-sec ye-split ye-split--center">
              <div className="ye-stack">
                <h2 className="ye-serif ye-h2">Plan your gifting year once</h2>
                <p className="ye-body ye-on-dark">
                  Share your occasions and headcount for the year. We plan each one and remind you ahead of every date.
                </p>
                <a className="ye-btn ye-btn--gold ye-self-start" href="#quote" onClick={() => setOcc('Annual plan')}>
                  Plan my gifting year
                </a>
              </div>
              <ul className="ye-months">
                {MONTHS.map(([m, o]) => (
                  <li key={m} className={o ? 'is-on' : undefined}>
                    <p>{m}</p>
                    <p>{o}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* ── Reviews ── */}
      <section className="ye-reviews">
        <div className="ye-wrap ye-sec ye-reviews-in">
          <div className="ye-rating">
            <p className="ye-serif ye-num ye-rating-n">{rating.toFixed(1)}</p>
            <p className="ye-stars" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
              {[0, 1, 2, 3, 4].map(i => (
                <Star key={i} size={20} weight="fill" color="#B8913A" aria-hidden="true" />
              ))}
            </p>
            <p>From {reviewCount} reviews on Google</p>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="ye-link">
              Read all reviews
            </a>
          </div>
          <div className="ye-quote">
            <blockquote>
              <p className="ye-serif">“{review[0]}”</p>
              <footer>{review[1]}, Google review</footer>
            </blockquote>
            <div className="ye-quote-nav">
              <button
                type="button"
                className="ye-round"
                onClick={() => setRv(v => (v + REVIEWS.length - 1) % REVIEWS.length)}
                aria-label="Previous review"
              >
                <CaretLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ye-round ye-round--solid"
                onClick={() => setRv(v => (v + 1) % REVIEWS.length)}
                aria-label="Next review"
              >
                <CaretRight size={20} aria-hidden="true" />
              </button>
              <span className="ye-num ye-muted" aria-live="polite">
                {(rv % REVIEWS.length) + 1} of {REVIEWS.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="ye-wrap ye-sec ye-faq">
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

      {/* ── Closing ── */}
      <section className="ye-closing">
        {closeFlakes.map((s, i) => (
          <div key={i} className="ye-flake" aria-hidden="true" style={s} />
        ))}
        <div className="ye-wrap ye-closing-in">
          <h2 className="ye-serif ye-closing-title">
            {companyName ? `Ready to see ${companyName} on the box?` : page.closingDefault}
          </h2>
          <div className="ye-stack ye-stack--tight">
            <p className="ye-on-dark">
              {seasonal && cd && !cd.over
                ? `${xmas ? 'Christmas' : 'New Year'} orders close in ${cd.days} ${cd.days === 1 ? 'day' : 'days'}. We reply within 1 hour on business days.`
                : 'We reply within 1 hour on business days, with a quote within 24 hours.'}
            </p>
            <div className="ye-ctas">
              <a className="ye-btn ye-btn--gold ye-btn--lg" href="#quote">
                Get a quote
              </a>
              <WhatsAppButton className="ye-btn ye-btn--ghost ye-btn--lg" where="closing" />
            </div>
          </div>
        </div>
      </section>

      <footer className="ye-footer">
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
            <button ref={qvClose} type="button" className="ye-icon-btn ye-icon-btn--lg ye-self-end" onClick={() => setQv(null)} aria-label="Close">
              <X size={16} weight="bold" aria-hidden="true" />
            </button>
            <div className="ye-drawer-img">
              <GiftImg gift={qvGift} alt={qvGift.name} lazy={false} />
            </div>
            <span className={`ye-tag ye-tag--${qvGift.kind} ye-tag--static`}>{kindLabel(qvGift)}</span>
            <h3 id={`${uid}-qv`} className="ye-serif ye-drawer-name">
              {qvGift.name}
            </h3>
            <p className="ye-price ye-price--lg">
              {inr(qvGift.price)}
              <span> per gift + GST · minimum {MOQ}</span>
            </p>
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
            <button type="button" className="ye-btn ye-btn--green ye-btn--block" onClick={() => toggle(qvGift.id)}>
              {added.includes(qvGift.id) ? 'Remove from quote list' : 'Add to quote list'}
            </button>
          </div>
        </div>
      )}

      {/* ── Floating quote list (desktop) and bottom bar (phones) ── */}
      {n > 0 && (
        <a className="ye-stub" href="#quote" aria-label={`Quote list, ${n} ${n === 1 ? 'gift' : 'gifts'}. Review and send`}>
          <div className="ye-stub-head">
            <span>Quote list</span>
            <span className="ye-num">
              {n} {n === 1 ? 'gift' : 'gifts'}
            </span>
          </div>
          <div className="ye-stub-line">
            {cart.slice(-2).map(g => g.name).join(' · ')}
            {n > 2 ? ` and ${n - 2} more` : ''}
          </div>
          <div className="ye-stub-cta">Review and send</div>
        </a>
      )}
      <div className="ye-mbar">
        <a href="#quote" className="ye-btn ye-btn--green">
          Get a quote{cartLabel}
        </a>
        <WhatsAppButton className="ye-btn ye-btn--outline" where="mobile_bar" />
      </div>
    </div>
  )
}
