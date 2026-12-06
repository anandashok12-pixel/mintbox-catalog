import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import GiftingTrendsClient from '@/components/pages/GiftingTrendsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Trends 2026 in India | MintBox Report',
  description: 'The top corporate gifting trends for 2026: sustainability, personalisation, tech gifts, and wellness. MintBox insight for Indian HR and procurement teams.',
  path: '/guides/corporate-gifting-trends-2026',
  type: 'article',
})
export const revalidate = 3600

export default async function GiftingTrendsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifting-trends-2026')
  return <GiftingTrendsClient products={products} categories={categories} />
}
