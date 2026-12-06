import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import GstCorporateGiftsClient from '@/components/pages/GstCorporateGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'GST on Corporate Gifts: Rules + 10 Tax-Smart Ideas (2026)',
  description:
    'Plain-English guide to GST on corporate gifts in India - the ₹50,000 employee rule, blocked ITC under Section 17(5)(h), and 10 tax-smart gift ideas for 2026.',
  path: '/guides/gst-on-corporate-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function GstCorporateGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'gst-on-corporate-gifts')
  return <GstCorporateGiftsClient products={products} categories={categories} />
}
