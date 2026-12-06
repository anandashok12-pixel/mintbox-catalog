import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import CollectionsHubClient from '@/components/pages/CollectionsHubClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gift Collections: Hampers & Curated Sets | MintBox',
  description: 'Browse 200+ corporate gifts - drinkware, stationery, tech gadgets, hampers, eco-friendly gifts and apparel. Filter by category, occasion, and budget.',
  path: '/collections/corporate-gifts',
  ogTitle: 'Corporate Gift Collections - MintBox',
  ogDescription: 'Curated corporate gifting collections for every occasion and budget.',
})

export const revalidate = 3600

export default async function CollectionsHubPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'collections-hub')


  return <CollectionsHubClient products={products} categories={categories} />
}
