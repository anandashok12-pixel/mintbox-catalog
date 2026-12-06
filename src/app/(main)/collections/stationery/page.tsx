import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import StationeryCollectionClient from '@/components/pages/StationeryCollectionClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Stationery Gifts: Notebooks & Pens | MintBox',
  description: 'Branded corporate stationery: notebooks, pens, planners and desk sets. Custom logo printing from 10 units. Ideal for onboarding and client gifts. Bulk pricing.',
  path: '/collections/stationery',
})

export const revalidate = 3600

export default async function StationeryPage() {
  const data = await loadStorefront({ limit: 500 }, 'stationery')
  let products = data.products
  const { categories } = data


  // Filter to category-relevant products only
  const targetCat = categories.find((c: any) => {
    const text = ((c.slug || '') + ' ' + (c.name || '')).toLowerCase()
    return text.includes('stationery')
  })
  if (targetCat) {
    products = products.filter((p: any) => {
      const catId = typeof p.category === 'object' ? p.category?.id : p.category
      return catId === targetCat.id
    })
  }

  return <StationeryCollectionClient products={products} categories={categories} />
}
