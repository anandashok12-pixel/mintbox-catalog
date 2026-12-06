import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import FarewellGiftsClient from '@/components/pages/FarewellGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '25 Farewell Gift Ideas for Colleagues (2026) | MintBox',
  description:
    '25 farewell gift ideas for colleagues across every budget - from ₹200 desk plants to premium hampers. Etiquette, card messages, and bulk options included.',
  path: '/guides/farewell-gifts-for-colleagues',
  type: 'article',
})
export const revalidate = 3600

export default async function FarewellGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'farewell-gifts-for-colleagues')
  return <FarewellGiftsClient products={products} categories={categories} />
}
