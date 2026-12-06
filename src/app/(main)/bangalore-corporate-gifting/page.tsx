import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BangaloreCorporateGiftingClient from '@/components/pages/BangaloreCorporateGiftingClient'
import '../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting in Bangalore: Bulk & Same-Day | MintBox',
  description: 'Corporate gifting in Bangalore: same-day delivery across Koramangala, Whitefield, HSR Layout & Electronic City. Bulk from 10 units, with logo customisation.',
  path: '/bangalore-corporate-gifting',
  ogTitle: 'Corporate Gifting in Bangalore - MintBox',
  ogDescription: 'Same-day corporate gift delivery in Bangalore. Bulk orders from 10 units, logo customisation, GST-compliant invoicing.',
})

export const revalidate = 3600

export default async function BangaloreCorporateGiftingPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'bangalore-corporate-gifting')


  return <BangaloreCorporateGiftingClient products={products} categories={categories} />
}
