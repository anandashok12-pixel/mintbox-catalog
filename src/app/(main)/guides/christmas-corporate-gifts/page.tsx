import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import ChristmasGiftsClient from '@/components/pages/ChristmasGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Christmas Corporate Gifts for Employees & Clients | MintBox',
  description: 'Corporate Christmas gifts for Indian businesses - curated hampers, branded gifts, and festive sets. Order early, pan-India delivery from MintBox.',
  path: '/guides/christmas-corporate-gifts',
  type: 'article',
})

export const revalidate = 3600

export default async function ChristmasGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'christmas-corporate-gifts')


  return <ChristmasGiftsClient products={products} categories={categories} />
}
