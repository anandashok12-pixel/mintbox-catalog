import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import PersonalizedMugsClient from '@/components/pages/PersonalizedMugsClient'
import '../../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Personalized Coffee Mugs for Corporate Gifting | MintBox',
  description: 'Order personalised coffee mugs with your company logo. Ceramic, enamel and stainless steel options for bulk corporate gifting. MOQ 10 units, Pan-India delivery.',
  path: '/collections/drinkware/personalized-coffee-mugs',
})
export const revalidate = 3600

export default async function PersonalizedMugsPage() {
  const data = await loadStorefront({ limit: 500 }, 'personalized-coffee-mugs')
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

  return <PersonalizedMugsClient products={products} categories={categories} />
}
