import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import CustomWaterBottlesClient from '@/components/pages/CustomWaterBottlesClient'
import '../../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Customized Water Bottles for Corporate Gifting | MintBox',
  description: 'Order customized water bottles with your company logo. Stainless steel, copper, and insulated bottles for bulk corporate gifting. MOQ 10 units.',
  path: '/collections/drinkware/customized-water-bottles',
})
export const revalidate = 3600

export default async function CustomWaterBottlesPage() {
  const data = await loadStorefront({ limit: 500 }, 'customized-water-bottles')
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

  return <CustomWaterBottlesClient products={products} categories={categories} />
}
