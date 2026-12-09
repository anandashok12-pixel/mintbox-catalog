import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { cardImageUrl } from '@/lib/cardImage'
import { getGoogleReviews } from '@/lib/googleReviews'
import YearEndLanding from '@/components/ads/yearEnd/YearEndLanding'
import { PAGES, PAGE_KEYS, type Gift, type PageKey } from '@/components/ads/yearEnd/data'
import '@/components/ads/yearEnd/year-end.css'

// Google Ads landing pages for the year-end season. Deliberately noindex and
// without site navigation: one page per ad group, one primary action.
// Products are read from the CMS and the page is regenerated hourly, so
// prices and stock follow the catalogue without a redeploy.

// Hamper categories: "Hampers & Boxes" and "New Year Hampers".
const HAMPER_SLUGS = ['diwali-gift-boxes', 'new-year-gift-hampers']
const SETS_SLUG = 'executive-sets'

export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return PAGE_KEYS.map(page => ({ page }))
}

interface ProductDoc {
  id: number
  name: string
  price?: number | null
  description?: string | null
  features?: Array<{ feature?: string | null }> | null
  image?: { url?: string | null } | number | null
  category?: { slug?: string | null } | number | null
}

const tidy = (s: string) => s.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim()

const getGifts = cache(async (): Promise<Gift[]> => {
  try {
    const payload = await getPayload({ config: configPromise })
    const cats = await payload.find({
      collection: 'categories',
      where: { slug: { in: [...HAMPER_SLUGS, SETS_SLUG] } },
      limit: 5,
    })
    const setsId = cats.docs.find(c => c.slug === SETS_SLUG)?.id
    const ids = cats.docs.map(c => c.id)
    if (!ids.length) return []
    const res = await payload.find({
      collection: 'products',
      where: { and: [{ category: { in: ids } }, { inStock: { equals: true } }] },
      pagination: false,
      depth: 1,
    })
    return (res.docs as unknown as ProductDoc[])
      .filter(p => typeof p.price === 'number' && p.price > 0)
      .map(p => {
        const full = typeof p.image === 'object' && p.image ? p.image.url ?? null : null
        const catId = typeof p.category === 'object' && p.category ? (p.category as { id?: number }).id : p.category
        return {
          id: p.id,
          name: tidy(p.name),
          price: Math.round(p.price!),
          kind: catId === setsId ? ('set' as const) : ('hamper' as const),
          img: cardImageUrl(full) ?? full,
          imgFull: full,
          description: tidy(p.description ?? ''),
          features: (p.features ?? []).map(f => tidy(f.feature ?? '')).filter(Boolean),
        }
      })
      .sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
  } catch (err) {
    console.error('[lp] Payload query failed:', err)
    return []
  }
})

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params
  const cfg = PAGES[page as PageKey]
  if (!cfg) return {}
  return {
    title: { absolute: cfg.title },
    description: cfg.description,
    robots: { index: false, follow: false },
    alternates: { canonical: `/lp/${cfg.key}` },
  }
}

export default async function LandingPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  const cfg = PAGES[page as PageKey]
  if (!cfg) notFound()
  const [gifts, reviews] = await Promise.all([getGifts(), getGoogleReviews()])
  // Fall back to the last verified Google figures if the Places API is unavailable.
  const rating = reviews.rating ?? 4.9
  const reviewCount = reviews.count ?? 27
  return <YearEndLanding page={cfg} gifts={gifts} rating={rating} reviewCount={reviewCount} />
}
