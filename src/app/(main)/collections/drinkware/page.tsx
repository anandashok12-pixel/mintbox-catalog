import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import DrinkwareCollectionClient from '@/components/pages/DrinkwareCollectionClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Drinkware Gifts: Bottles, Mugs & More | MintBox',
  description: 'Branded corporate drinkware: stainless bottles, ceramic mugs, tumblers and travel cups. Logo printing from 10 units. Bulk pricing and Pan-India delivery.',
  path: '/collections/drinkware',
})

export const revalidate = 3600

export default async function DrinkwarePage() {
  const data = await loadStorefront({ limit: 500 }, 'drinkware')
  let products = data.products
  const { categories } = data


  // Filter to category-relevant products only
  const targetCat = categories.find((c: any) => {
    const text = ((c.slug || '') + ' ' + (c.name || '')).toLowerCase()
    return text.includes('drinkware')
  })
  if (targetCat) {
    products = products.filter((p: any) => {
      const catId = typeof p.category === 'object' ? p.category?.id : p.category
      return catId === targetCat.id
    })
  }

  return <DrinkwareCollectionClient products={products} categories={categories} />
}
