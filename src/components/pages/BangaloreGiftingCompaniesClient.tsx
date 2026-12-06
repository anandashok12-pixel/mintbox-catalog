'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import FAQSection from '@/components/content/FAQSection'
import MidPageCTA from '@/components/content/MidPageCTA'
import LastUpdatedDate from '@/components/content/LastUpdatedDate'
import {
  ALSO, CHECKLIST, COMPARE, FAQ_ITEMS, IDEAS, NEED_LABEL, NEEDS, ORDER_DATES, PUBLISHED,
  QUICK_LIST, USE_CASES, VENDORS, type NeedKey,
} from './bangaloreCompaniesData'

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
const CHECK_KEY = 'mbChk'

const TOC = [
  ['new-year-dates', 'New Year order dates'],
  ['list', 'The top 10'],
  ['compare', 'Compare'],
  ['also-worth-a-look', 'Also worth a look'],
  ['budget', 'Budget calculator'],
  ['gift-ideas', 'Gift ideas'],
  ['checklist', 'Vendor checklist'],
  ['faq', 'FAQ'],
  ['method', 'How we picked'],
] as const

function HeroArt() {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className="cgb-hero-art">
      <defs>
        <linearGradient id="cgbG1" x1="0" x2="1"><stop offset="0" stopColor="#2a6b56" /><stop offset="1" stopColor="#174235" /></linearGradient>
        <linearGradient id="cgbG2" x1="0" x2="1"><stop offset="0" stopColor="#d8b850" /><stop offset="1" stopColor="#9c7c20" /></linearGradient>
      </defs>
      <ellipse cx="200" cy="360" rx="150" ry="18" fill="#0c2a21" opacity=".55" />
      <rect x="70" y="210" width="260" height="150" rx="6" fill="url(#cgbG1)" />
      <rect x="60" y="190" width="280" height="34" rx="5" fill="#2f7a62" />
      <rect x="186" y="190" width="28" height="170" fill="url(#cgbG2)" />
      <rect x="120" y="120" width="160" height="78" rx="5" fill="#F5F0E6" />
      <rect x="112" y="108" width="176" height="22" rx="4" fill="#fffaf0" />
      <rect x="190" y="108" width="20" height="90" fill="url(#cgbG2)" />
      <path d="M200 106 C160 60 120 80 150 104 C165 116 190 110 200 106Z" fill="url(#cgbG2)" />
      <path d="M200 106 C240 60 280 80 250 104 C235 116 210 110 200 106Z" fill="url(#cgbG2)" />
      <circle cx="200" cy="106" r="10" fill="#e3c768" />
      <text x="200" y="168" textAnchor="middle" fontFamily="'Libre Baskerville', serif" fontSize="28" fontWeight="700" fill="#1B4D3E">2027</text>
      <g fill="#B8972E" opacity=".45"><circle cx="90" cy="70" r="3" /><circle cx="330" cy="140" r="4" /><circle cx="60" cy="160" r="2.5" /><circle cx="350" cy="60" r="3" /><circle cx="300" cy="40" r="2" /></g>
    </svg>
  )
}

function NeedsPicker({ selected, toggle }: { selected: Set<NeedKey>; toggle: (k: NeedKey) => void }) {
  const hits = selected.size ? VENDORS.filter(v => [...selected].every(s => v.needs.includes(s))) : []
  return (
    <div className="cgb-pick" role="group" aria-labelledby="cgbPickLbl">
      <p id="cgbPickLbl" className="cgb-pick-label">What do you need? Pick one or more to see the best fits.</p>
      <div className="cgb-chips">
        {NEEDS.map(n => (
          <button key={n.key} type="button" className="cgb-chip" aria-pressed={selected.has(n.key)} onClick={() => toggle(n.key)}>
            {n.label}
          </button>
        ))}
      </div>
      <p className="cgb-pick-out" aria-live="polite">
        {!selected.size && 'Tap a need above and we will point you to the right names on the list.'}
        {selected.size > 0 && hits.length === 0 && 'No single company ticks every box. Try fewer needs, or split the order between two vendors.'}
        {hits.length > 0 && (
          <>
            Best fits:{' '}
            {hits.map((v, i) => (
              <span key={v.id}>
                <a href={`#${v.id}`}>#{v.rank} {v.name}</a>{i < hits.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </>
        )}
      </p>
    </div>
  )
}

function BudgetCalculator() {
  const [qty, setQty] = useState('100')
  const [ppl, setPpl] = useState(1000)
  const [brand, setBrand] = useState(60)
  const [ship, setShip] = useState(120)
  const n = Math.max(1, Number(qty) || 1)
  const per = ppl + brand + ship
  const tips: string[] = []
  if (n < 25) tips.push('Under 25 gifts: vendors with low minimums (MintBox for hampers, Yoode for apparel) will be easiest to work with.')
  else if (n > 500) tips.push('Over 500 gifts: ask every vendor for a dispatch plan and a sample box before you confirm.')
  if (ppl < 600) tips.push('Under ₹600 a gift, one good product beats a box of small fillers.')
  else if (ppl >= 2500) tips.push('At ₹2,500 and above, ask for brand-name products and a personalised note card.')
  if (ship >= 220) tips.push('Home delivery: send the address list by 15 December for New Year arrival.')

  return (
    <div className="cgb-calc">
      <div>
        <label htmlFor="cgbQty">Number of recipients</label>
        <input id="cgbQty" type="number" min={1} inputMode="numeric" value={qty} onChange={e => setQty(e.target.value)} />
        <label htmlFor="cgbPpl">Gift budget per person: <strong>{inr(ppl)}</strong></label>
        <input id="cgbPpl" type="range" min={300} max={10000} step={100} value={ppl} onChange={e => setPpl(Number(e.target.value))} />
        <label htmlFor="cgbBrand">Logo branding</label>
        <select id="cgbBrand" value={brand} onChange={e => setBrand(Number(e.target.value))}>
          <option value={0}>None</option>
          <option value={60}>Logo on box or sleeve (about ₹60 each)</option>
          <option value={150}>Logo on box and products (about ₹150 each)</option>
        </select>
        <label htmlFor="cgbShip">Delivery</label>
        <select id="cgbShip" value={ship} onChange={e => setShip(Number(e.target.value))}>
          <option value={0}>One office in Bangalore</option>
          <option value={120}>Several offices in India (about ₹120 each)</option>
          <option value={220}>Individual employee homes (about ₹220 each)</option>
        </select>
        <p className="cgb-small">Branding and courier figures are rough planning ranges, not a quote from any vendor. Totals are before GST, which varies by product.</p>
      </div>
      <div className="cgb-calc-res" aria-live="polite">
        <div className="cgb-calc-label">Estimated total before GST</div>
        <div className="cgb-calc-big">{inr(per * n)}</div>
        <p>{inr(per)} per recipient: {inr(ppl)} gift, {inr(brand)} branding, {inr(ship)} delivery.</p>
        {tips.length > 0 && <ul>{tips.map(t => <li key={t}>{t}</li>)}</ul>}
        <a href="/contact" className="cgb-btn">Get a MintBox quote for this budget</a>
      </div>
    </div>
  )
}

// Checklist ticks live in localStorage; read through useSyncExternalStore so
// the server render (no ticks) and the first client render agree.
const checkListeners = new Set<() => void>()
const readChecks = () => {
  try { return localStorage.getItem(CHECK_KEY) ?? '[]' } catch { return '[]' }
}
const subscribeChecks = (cb: () => void) => {
  checkListeners.add(cb)
  window.addEventListener('storage', cb)
  return () => { checkListeners.delete(cb); window.removeEventListener('storage', cb) }
}

function VendorChecklist() {
  const raw = useSyncExternalStore(subscribeChecks, readChecks, () => '[]')
  const done = useMemo<number[]>(() => {
    try {
      const v = JSON.parse(raw)
      return Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number') : []
    } catch { return [] }
  }, [raw])
  const save = (next: number[]) => {
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(next)) } catch { /* storage blocked */ }
    checkListeners.forEach(cb => cb())
  }
  return (
    <>
      <p className="cgb-lead">Tick them off as you go through calls. Your ticks stay in this browser. <strong className="cgb-count">{done.length} of {CHECKLIST.length}</strong> covered.</p>
      <ul className="cgb-chk">
        {CHECKLIST.map((c, i) => (
          <li key={c.q}>
            <label>
              <input type="checkbox" checked={done.includes(i)} onChange={e => save(e.target.checked ? [...done, i] : done.filter(x => x !== i))} />
              <span>{c.q}<small>{c.why}</small></span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="cgb-reset" onClick={() => save([])}>Clear ticks</button>
    </>
  )
}

function CompareTable() {
  const [asc, setAsc] = useState<boolean | null>(null)
  const rows = useMemo(
    () => (asc === null ? COMPARE : [...COMPARE].sort((a, b) => (a.year - b.year) * (asc ? 1 : -1))),
    [asc],
  )
  const head = ['#', 'Company', 'Area', 'Founded', 'Strongest at', 'Good to know']
  return (
    <div className="cgb-table-wrap">
      <table className="cgb-table">
        <thead>
          <tr>
            {head.map(h => (
              <th key={h} scope="col" aria-sort={h === 'Founded' && asc !== null ? (asc ? 'ascending' : 'descending') : undefined}>
                {h === 'Founded'
                  ? <button type="button" onClick={() => setAsc(a => (a === null ? true : !a))}>Founded ↕</button>
                  : h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className={r.id === 'mintbox' ? 'cgb-me' : undefined}>
              <td data-l="#">{r.rank}</td>
              <td data-l="Company"><a href={`#${r.id}`}>{r.name}</a></td>
              <td data-l="Area">{r.area}</td>
              <td data-l="Founded" className="cgb-nowrap">{r.founded}</td>
              <td data-l="Strongest at">{r.strong}</td>
              <td data-l="Good to know">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function BangaloreGiftingCompaniesClient() {
  const [selected, setSelected] = useState<Set<NeedKey>>(new Set())
  const toggle = (k: NeedKey) => setSelected(prev => {
    const next = new Set(prev)
    if (next.has(k)) next.delete(k)
    else next.add(k)
    return next
  })
  const isHit = (needs: NeedKey[]) => [...selected].every(s => needs.includes(s))

  return (
    <div className="cp-wrapper cgb">
      <Navbar />

      {/* HERO */}
      <section className="cp-hero">
        <div className="cp-hero-pattern" aria-hidden="true" />
        <div className="cp-hero-inner">
          <div>
            <nav className="cp-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="cp-breadcrumb-sep">›</span>
              <Link href="/guides">Guides</Link>
              <span className="cp-breadcrumb-sep">›</span>
              <span className="cp-breadcrumb-current">Gifting Companies in Bangalore</span>
            </nav>
            <div className="cp-hero-eyebrow">Buyer&apos;s Guide · New Year 2027</div>
            <h1 className="cp-hero-title">
              Top 10 Corporate Gifting Companies{' '}<br />
              <em>in Bangalore for New Year 2027</em>
            </h1>
            <div className="cp-hero-rule" />
            <p className="cp-hero-sub">
              Bangalore has a long list of corporate gift suppliers, and most of them look the same from their
              websites. This guide narrows it to ten worth calling this New Year: what each does well, where it is,
              and who it suits. After the list you get order dates for 1 January delivery, a budget calculator, and
              the questions to ask before you pay an advance.
            </p>
            <div className="cgb-byline">
              <Image src="/ashok-kumar-n.jpg" alt="" width={48} height={48} className="cgb-avatar" />
              <span>
                By <a href="/about" rel="author">Ashok Kumar N</a>, Founder of MintBox<br />
                Updated <time dateTime={PUBLISHED}>6 December 2026</time> · 10 min read
              </span>
            </div>
            <NeedsPicker selected={selected} toggle={toggle} />
          </div>
          <div className="cp-hero-visual cgb-hero-visual">
            <HeroArt />
          </div>
        </div>
      </section>

      {/* QUICK ANSWER */}
      <div className="cp-aeo-band">
        <div className="cp-container">
          <div className="cp-quick-answer cgb-answer" id="quick-answer">
            <div className="cp-quick-answer-label">Quick Answer</div>
            <p className="cp-quick-answer-text">
              The top corporate gifting companies in Bangalore for New Year 2027 are BoxUp Luxury Gifting, The Giving
              Tree, MintBox, TapWell, Regalos, Thandava Gifts, Yoode, The Gift Lounge, Novel Gifting and Thomas
              Corporate Gifts. For New Year hampers and client gifts, start with BoxUp, The Giving Tree or MintBox.
              For branded apparel, bags and welcome kits, start with TapWell, Yoode or Novel Gifting. For delivery
              before 1 January, confirm your order by mid December.
            </p>
            <ol className="cgb-quick-list">
              {QUICK_LIST.map(q => (
                <li key={q.id}><a href={`#${q.id}`}>{q.name}</a>: {q.blurb}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* SECTION LINKS */}
      <nav className="cgb-toc" aria-label="Sections">
        <div className="cgb-toc-scroll">
          {TOC.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
      </nav>

      {/* ORDER DATES */}
      <section id="new-year-dates" className="cp-section cp-section--white">
        <div className="cp-container">
          <div className="cp-section-eyebrow">Plan backwards from 1 January</div>
          <h2 className="cp-section-title">New Year 2027 Corporate Gift Order Dates</h2>
          <p className="cgb-lead">
            New Year gifting gets squeezed between Christmas and year-end closing, and courier networks slow down in
            the last week of December. These are the dates we plan around for gifts that should land before 1 January.
          </p>
          <ol className="cgb-dates">
            {ORDER_DATES.map(d => (
              <li key={d.iso}><time dateTime={d.iso}>{d.label}</time><span>{d.text}</span></li>
            ))}
          </ol>
          <p className="cgb-small">
            These are MintBox&apos;s planning dates, not every vendor&apos;s. Ask each company for its own cutoff in
            writing. If you are past these dates, a &ldquo;first week of January&rdquo; gift with a new year note works
            just as well.
          </p>

          <h2 className="cp-section-title cgb-mt">Pick by Use, Then by Vendor</h2>
          <p className="cgb-lead">
            Decide which job you are hiring a gifting company to do. A vendor that is great at printed hoodies for 800
            people is rarely the one you want for 40 premium client hampers, and the reverse is also true.
          </p>
          <div className="cgb-uses">
            {USE_CASES.map(u => (
              <div key={u.title}><strong>{u.title}</strong>{u.text}</div>
            ))}
          </div>
        </div>
      </section>

      {/* THE LIST */}
      <section id="list" className="cp-section cp-section--cream">
        <div className="cp-container">
          <div className="cp-section-eyebrow">The shortlist</div>
          <h2 className="cp-section-title">The Top 10 Corporate Gifting Companies in Bangalore</h2>
          <p className="cgb-lead">
            Some of these are hamper curators, some are corporate gift suppliers and manufacturers, and a few do both.
            Here is what each of these Bangalore gifting vendors is best at.
          </p>
          <p className="cgb-small">Client counts and volumes are what each company states publicly. We have not audited them.</p>

          {VENDORS.map(v => {
            const state = !selected.size ? '' : isHit(v.needs) ? ' cgb-hit' : ' cgb-dim'
            return (
              <article key={v.id} id={v.id} className={`cgb-co${v.mintbox ? ' cgb-co--mint' : ''}${state}`}>
                <div className="cgb-rank" aria-hidden="true">{v.rank}</div>
                <div>
                  <figure className="cgb-ill" role="img" aria-label={v.art.label} dangerouslySetInnerHTML={{ __html: v.art.svg }} />
                  <h3><span className="cgb-sr">#{v.rank} </span>{v.name}</h3>
                  <p className="cgb-where">{v.where}</p>
                  <ul className="cgb-tags">{v.needs.map(n => <li key={n}>{NEED_LABEL[n]}</li>)}</ul>
                  {v.paras.map((p, i) => (
                    <p key={i}>
                      {p}
                      {v.site && i === v.paras.length - 1 && (
                        <> <a href={v.site.href} rel="nofollow noopener noreferrer" target="_blank">{v.site.label}</a></>
                      )}
                    </p>
                  ))}
                  {v.mintbox && (
                    <div className="cgb-co-ctas">
                      <a href="/catalog" className="cgb-cta-primary">See New Year hampers</a>
                      <a href="/contact" className="cgb-cta-ghost">Request a quote</a>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* COMPARE */}
      <section id="compare" className="cp-section cp-section--white">
        <div className="cp-container">
          <h2 className="cp-section-title">Corporate Gift Suppliers in Bangalore Compared</h2>
          <p className="cgb-lead">Tap &ldquo;Founded&rdquo; to sort by age. Years are what each company gives on its own materials or listings.</p>
          <CompareTable />
        </div>
      </section>

      {/* ALSO */}
      <section id="also-worth-a-look" className="cp-section cp-section--cream">
        <div className="cp-container">
          <h2 className="cp-section-title">Also Worth a Look</h2>
          <p className="cgb-lead">
            These Bangalore corporate gift suppliers did not make our top 10, mostly because we could not find enough
            public detail about them to compare fairly. They show up often in local search results, so they are worth
            a quote if the ten above do not fit. Google ratings are as of December 2026.
          </p>
          <div className="cgb-also">
            {ALSO.map(a => <div key={a.name}><strong>{a.name}</strong>{a.text}</div>)}
          </div>
        </div>
      </section>

      {/* BUDGET */}
      <section id="budget" className="cp-section cp-section--white">
        <div className="cp-container">
          <div className="cp-section-eyebrow">Free tool</div>
          <h2 className="cp-section-title">New Year Corporate Gift Budget Calculator</h2>
          <p className="cgb-lead">
            Work out a realistic total before you ask for quotes. Vendors quote faster, and more honestly, when you
            give them a per-gift number.
          </p>
          <BudgetCalculator />
        </div>
      </section>

      {/* IDEAS */}
      <section id="gift-ideas" className="cp-section cp-section--cream">
        <div className="cp-container">
          <h2 className="cp-section-title">Corporate New Year Gift Ideas by Budget</h2>
          <p className="cgb-lead">
            New Year business gifts work best when people use them in January. Most teams got a sweet box at Diwali a
            few weeks earlier, so pick something for the desk or the home this time.
          </p>
          <div className="cp-budget-grid">
            {IDEAS.map((b, i) => (
              <div key={b.band} className={`cp-budget-card${i === 1 ? ' cp-budget-card--featured' : ''}`}>
                <div className="cp-budget-price">{b.band}</div>
                <ul className="cgb-idea-list">{b.items.map(it => <li key={it}>{it}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="cgb-lead cgb-mt-sm">
            Browse ready New Year hampers in the <a href="/catalog">MintBox catalogue</a>, or read our{' '}
            <a href="/guides/corporate-gifting-handbook">corporate gifting handbook</a> for how to plan a full year of
            gifting. Planning further ahead? See <a href="/guides/diwali-corporate-gifts">Diwali corporate gifts</a> and{' '}
            <a href="/guides/diwali-gifts-for-employees">Diwali gifts for employees</a>.
          </p>
        </div>
      </section>

      <MidPageCTA variant="quote" />

      {/* CHECKLIST */}
      <section id="checklist" className="cp-section cp-section--white">
        <div className="cp-container--narrow">
          <h2 className="cp-section-title">10 Questions to Ask Any Corporate Gifting Vendor</h2>
          <VendorChecklist />
        </div>
      </section>

      {/* FAQ: FAQPage schema is emitted by the server page */}
      <section id="faq" className="cp-section cp-section--cream">
        <div className="cp-container--narrow">
          <FAQSection items={FAQ_ITEMS} title="Frequently Asked Questions" emitSchema={false} />
        </div>
      </section>

      {/* METHOD + AUTHOR */}
      <section id="method" className="cp-section cp-section--white">
        <div className="cp-container--narrow">
          <h2 className="cp-section-title">How We Picked, and a Disclosure</h2>
          <p className="cgb-lead">
            This list is published by MintBox, which is on it at #3. We have tried to be fair to everyone else. Every
            company here is based in Bangalore and does corporate orders as its main business. We looked at what each
            one specialises in, how long it has been operating, its stated client base and its range, using each
            company&apos;s own website, business listings and press coverage as of December 2026. Where sources
            disagree on a founding year, we say so.
          </p>
          <p className="cgb-lead">
            No company paid to be on this list, and we have not placed orders with the other nine. The ranking is our
            judgement for a typical Bangalore HR or admin buyer. If you run one of these companies and something here
            is out of date, write to <a href="mailto:hello@themintbox.in">hello@themintbox.in</a> and we will correct it.
          </p>
          <div className="cgb-bio">
            <Image src="/ashok-kumar-n.jpg" alt="Ashok Kumar N, founder of MintBox" width={72} height={72} className="cgb-avatar" />
            <p>
              <strong>About the author.</strong> <a href="/about" rel="author">Ashok Kumar N</a> founded MintBox in
              Bengaluru in 2025. He spent twenty years in the Indian Air Force as a technical supervisor, then led
              projects and operations at HCL Infosystems, GE Power and Sodexo, and spent eight years at Updater
              Services (UDS), rising from Regional Manager to AVP Operations.
            </p>
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section className="cp-section cp-section--cream">
        <div className="cp-container">
          <h2 className="cp-section-title">Related Guides</h2>
          <div className="cp-related-grid">
            {[
              { label: 'Bangalore', title: 'Corporate Gifting in Bangalore', href: '/bangalore-corporate-gifting' },
              { label: 'Suppliers', title: 'Bangalore Gift Suppliers', href: '/bangalore-corporate-gifting/suppliers' },
              { label: 'Seasonal', title: 'Christmas Corporate Gifts', href: '/guides/christmas-corporate-gifts' },
              { label: 'Planning', title: 'Corporate Gifting Budget', href: '/guides/corporate-gifting-budget' },
              { label: 'Client Gifts', title: 'Corporate Gifts for Clients', href: '/guides/corporate-gifts-for-clients' },
              { label: 'Handbook', title: 'The Corporate Gifting Handbook', href: '/guides/corporate-gifting-handbook' },
            ].map(link => (
              <a key={link.href} href={link.href} className="cp-related-card">
                <div className="cp-related-card-label">{link.label}</div>
                <div className="cp-related-card-title">{link.title}</div>
                <div className="cp-related-card-arrow">→</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="cp-container--narrow" style={{ padding: '0 24px' }}>
        <LastUpdatedDate date={PUBLISHED} />
      </div>

      <Footer />
      <WhatsAppFloat />
    </div>
  )
}
