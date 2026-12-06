import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import FamousBangaloreGiftsClient from '@/components/pages/FamousBangaloreGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '15 Famous Bangalore Gifts for Corporate Hampers (2026)',
  description:
    'From GI-tagged Channapatna toys to Coorg coffee - 15 famous Bangalore gifts that belong in corporate hampers, with prices, cultural context, and courier tips.',
  path: '/bangalore-corporate-gifting/famous-bangalore-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function FamousBangaloreGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'famous-bangalore-gifts')
  return <FamousBangaloreGiftsClient products={products} categories={categories} />
}
