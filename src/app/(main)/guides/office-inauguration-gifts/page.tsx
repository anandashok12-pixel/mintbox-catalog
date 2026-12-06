import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import InaugurationGiftsClient from '@/components/pages/InaugurationGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '12 Office Inauguration Gift Ideas (2026) | MintBox',
  description:
    '12 thoughtful office inauguration gift ideas - for the new office and for opening-day guests, with ₹500–5,000 budget bands and Indian etiquette tips for 2026.',
  path: '/guides/office-inauguration-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function OfficeInaugurationGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'office-inauguration-gifts')
  return <InaugurationGiftsClient products={products} categories={categories} />
}
