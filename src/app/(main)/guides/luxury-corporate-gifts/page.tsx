import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import LuxuryGiftsClient from '@/components/pages/LuxuryGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '12 Luxury Corporate Gifts for VIP Clients (2026)',
  description:
    'Luxury corporate gifts for VIP clients and leadership - 12 ideas from ₹2,000 to ₹10,000+ with compliance notes, presentation tips, and bulk options.',
  path: '/guides/luxury-corporate-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function LuxuryGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'luxury-corporate-gifts')
  return <LuxuryGiftsClient products={products} categories={categories} />
}
