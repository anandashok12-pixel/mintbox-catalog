import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import configPromise from '@payload-config'
import { CATALOG_TAG } from '@/lib/catalogCache'
import { slimProducts } from '@/lib/slimProducts'

/** ISR window for content pages. CMS edits revalidate on demand before this. */
export const CONTENT_REVALIDATE_SECONDS = 3600

export interface StorefrontQuery {
  /** Max products returned (in sort order). Omit for the whole in-stock catalogue. */
  limit?: number
  sort?: 'order' | 'price'
  /** Only products priced at or below this (ex GST). */
  maxPrice?: number
  /** Only products that take logo branding. */
  customisable?: boolean
}

/**
 * Categories + in-stock products for a content page, cached under the
 * catalogue tag. Content pages are statically rendered with ISR; the
 * Products / Categories / Media hooks call revalidateCatalog(), which marks
 * this data and every page that read it stale. Arguments are part of the
 * cache key, so pages with the same query share one entry.
 */
export const getStorefrontData = unstable_cache(
  async (query: StorefrontQuery = {}) => {
    const payload = await getPayload({ config: configPromise })
    const and: Where[] = [{ inStock: { equals: true } }]
    if (query.maxPrice != null) and.push({ price: { less_than_equal: query.maxPrice } })
    if (query.customisable) and.push({ customisable: { equals: true } })

    const [categoriesResult, productsResult] = await Promise.all([
      payload.find({ collection: 'categories', sort: 'order', limit: 100 }),
      payload.find({
        collection: 'products',
        where: { and },
        sort: query.sort ?? 'order',
        ...(query.limit ? { limit: query.limit } : { pagination: false }),
        depth: 1,
      }),
    ])
    // Loosely typed, as the pages always passed it on: each client component
    // declares its own product / category shape.
    return {
      categories: categoriesResult.docs as any[],
      products: slimProducts(productsResult.docs) as any[],
    }
  },
  ['storefront-data'],
  { tags: [CATALOG_TAG], revalidate: CONTENT_REVALIDATE_SECONDS },
)

/** A Payload global (About / Contact / FAQ page content), cached under the catalogue tag. */
export const getPageGlobal = unstable_cache(
  async (slug: 'about-page' | 'contact-page' | 'faq-page') => {
    const payload = await getPayload({ config: configPromise })
    return (await payload.findGlobal({ slug })) as any
  },
  ['page-global'],
  { tags: [CATALOG_TAG], revalidate: CONTENT_REVALIDATE_SECONDS },
)

/**
 * Run a page's data load, deciding what a failure means:
 * - during `next build` (or `next dev`), render the empty state. Preview
 *   deploys may build without DATABASE_URL / PAYLOAD_SECRET, and ISR
 *   re-renders the page within the hour anyway.
 * - at runtime, rethrow. A failed ISR regeneration keeps serving the last
 *   good page, which beats caching an empty one for an hour.
 */
export async function loadOrFallback<T>(label: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load()
  } catch (err) {
    const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
    if (isBuild || process.env.NODE_ENV !== 'production') {
      console.error(`[${label}] Payload query failed; rendering empty state:`, err)
      return fallback
    }
    throw err
  }
}

/** getStorefrontData with the build-time fallback applied. */
export function loadStorefront(query: StorefrontQuery, label: string) {
  return loadOrFallback(label, () => getStorefrontData(query), { categories: [] as any[], products: [] as any[] })
}
