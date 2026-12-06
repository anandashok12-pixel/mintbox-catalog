import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import WhereToBuyBangaloreClient from '@/components/pages/WhereToBuyBangaloreClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'Where to Buy Corporate Gifts in Bangalore (2026)',
  description:
    'Where to buy corporate gifts in Bangalore: 12 best options by area - online suppliers, wholesale markets like Chickpet and SP Road, and same-day B2B delivery.',
  path: '/bangalore-corporate-gifting/where-to-buy',
  type: 'article',
})
export const revalidate = 3600

export default async function WhereToBuyBangalorePage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'where-to-buy')
  return <WhereToBuyBangaloreClient products={products} categories={categories} />
}
