import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import SustainableGiftsClient from '@/components/pages/SustainableGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Sustainable Corporate Gifts for Indian Businesses | MintBox',
  description: 'Eco-friendly and sustainable corporate gifts for ESG-conscious companies. Bamboo, seed kits, recycled stationery, and more. Bulk orders, pan-India delivery.',
  path: '/guides/sustainable-corporate-gifts',
  type: 'article',
})

export const revalidate = 3600

export default async function SustainableGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'sustainable-corporate-gifts')


  return <SustainableGiftsClient products={products} categories={categories} />
}
