import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import ClientGiftsClient from '@/components/pages/ClientGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Premium Corporate Gifts for Clients in India | MintBox',
  description: 'Impress clients with premium corporate gifts. Personalised, branded, and GST-compliant gifting from MintBox - hampers, drinkware, and custom sets.',
  path: '/guides/corporate-gifts-for-clients',
  type: 'article',
})
export const revalidate = 3600

export default async function ClientGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifts-for-clients')
  return <ClientGiftsClient products={products} categories={categories} />
}
