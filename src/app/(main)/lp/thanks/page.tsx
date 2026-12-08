import type { Metadata } from 'next'
import { CheckCircle, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import { PAGES, PHONE_DISPLAY, PHONE_HREF, whatsappHref, type PageKey } from '@/components/ads/yearEnd/data'
import '@/components/ads/yearEnd/year-end.css'

export const metadata: Metadata = {
  title: { absolute: 'Request received | MintBox' },
  robots: { index: false, follow: false },
}

export default async function LandingThanks({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const sp = await searchParams
  const ref = typeof sp.ref === 'string' ? sp.ref.slice(0, 20) : null
  const from = typeof sp.from === 'string' && sp.from in PAGES ? (sp.from as PageKey) : 'corporate-gifts'

  return (
    <div className="ye">
      <section className="ye-hero ye-thanks">
        <header className="ye-nav">
          <a href={`/lp/${from}`} aria-label="Back to MintBox gifts">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
            <img src="/mintbox-logo-white.webp" alt="MintBox" className="ye-logo" width={170} height={46} />
          </a>
        </header>
        <div className="ye-wrap ye-thanks-in">
          <CheckCircle size={44} weight="fill" color="#E8C97A" aria-hidden="true" />
          <h1 className="ye-serif ye-h1">Thank you. Your box is on our desk.</h1>
          <p className="ye-hero-lede">
            We reply within 1 hour on business days, on WhatsApp and email, and send options with a written quote within 24
            hours.
            {ref ? (
              <>
                {' '}
                Your reference is <strong>{ref}</strong>.
              </>
            ) : null}
          </p>
          <div className="ye-ctas">
            <a className="ye-btn ye-btn--gold ye-btn--lg" href={whatsappHref()} target="_blank" rel="noopener noreferrer">
              <WhatsappLogo size={18} aria-hidden="true" />
              Chat with us now
            </a>
            <a className="ye-btn ye-btn--ghost ye-btn--lg" href={PHONE_HREF}>
              Call {PHONE_DISPLAY}
            </a>
          </div>
          <a className="ye-gold" href={`/lp/${from}#catalogue`}>
            Back to the catalogue
          </a>
        </div>
      </section>
    </div>
  )
}
