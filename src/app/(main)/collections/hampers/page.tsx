import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import HampersCollectionClient from '@/components/pages/HampersCollectionClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gift Hampers for Every Occasion | MintBox',
  description: 'Curated corporate gift hampers for Diwali, onboarding and client appreciation. Custom branding, premium packaging, Pan-India delivery. Bulk from 10 units.',
  path: '/collections/hampers',
})

export const revalidate = 3600

export default async function HampersPage() {
  const data = await loadStorefront({ limit: 500 }, 'hampers')
  let products = data.products
  const { categories } = data


  // Filter to hamper-relevant categories. No category slug/name contains
  // "hamper", so the previous substring match never hit and the page fell
  // back to rendering the entire catalog.
  const HAMPER_SLUGS = ['baskets-packaging', 'tea-coffee', 'snacks-gourmet-food', 'chocolate-sweets']
  const matchedCatIds = new Set(
    categories.filter((c: any) => HAMPER_SLUGS.includes(c.slug)).map((c: any) => c.id),
  )
  if (matchedCatIds.size > 0) {
    products = products.filter((p: any) => {
      const catId = typeof p.category === 'object' ? p.category?.id : p.category
      return matchedCatIds.has(catId)
    })
  }

  return <HampersCollectionClient products={products} categories={categories} />
}
