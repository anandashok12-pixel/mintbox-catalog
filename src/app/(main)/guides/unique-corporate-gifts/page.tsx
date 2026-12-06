import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import UniqueGiftsClient from '@/components/pages/UniqueGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Unique Corporate Gift Ideas for Employees & Clients | MintBox',
  description: 'Discover unique corporate gifts that stand out. Personalised, creative, and memorable gifting ideas for Indian businesses. Bulk from 10 units, from MintBox.',
  path: '/guides/unique-corporate-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function UniqueGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'unique-corporate-gifts')
  return <UniqueGiftsClient products={products} categories={categories} />
}
