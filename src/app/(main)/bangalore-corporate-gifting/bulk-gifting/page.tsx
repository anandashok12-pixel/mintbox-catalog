import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BulkGiftingClient from '@/components/pages/BulkGiftingClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Bulk Corporate Gifts in Bangalore: 100 to 10,000 | MintBox',
  description: 'Scale your corporate gifting from 100 to 10,000 units. Transparent bulk pricing, a dedicated account manager, GST invoicing and Pan-India delivery.',
  path: '/bangalore-corporate-gifting/bulk-gifting',
  ogTitle: 'Bulk Corporate Gifting in Bangalore - MintBox',
  ogDescription: 'Scale your corporate gifting from 100 to 10,000 units. Transparent bulk pricing, dedicated account manager.',
})

export const revalidate = 3600

export default async function BulkGiftingPage() {
  const { products } = await loadStorefront({ limit: 500 }, 'bulk-gifting')


  return <BulkGiftingClient products={products} />
}
