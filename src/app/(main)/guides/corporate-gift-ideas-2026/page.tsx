import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import GiftIdeas2026Client from '@/components/pages/GiftIdeas2026Client'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gift Ideas 2026 | Trending Ideas | MintBox',
  description: 'Top corporate gift ideas for 2026: eco-friendly, tech, wellness, and personalised gifting trends. Curated for Indian businesses. Bulk from 10 units.',
  path: '/guides/corporate-gift-ideas-2026',
  type: 'article',
})
export const revalidate = 3600

export default async function GiftIdeas2026Page() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gift-ideas-2026')
  return <GiftIdeas2026Client products={products} categories={categories} />
}
