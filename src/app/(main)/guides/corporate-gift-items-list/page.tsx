import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import GiftItemsListClient from '@/components/pages/GiftItemsListClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gift Items List: 50 Ideas by Budget (2026)',
  description:
    'The complete corporate gift items list - 50 ideas across drinkware, stationery, tech, bags, wellness, edible, eco, and premium, each with ₹ price ranges.',
  path: '/guides/corporate-gift-items-list',
  type: 'article',
})
export const revalidate = 3600

export default async function GiftItemsListPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gift-items-list')
  return <GiftItemsListClient products={products} categories={categories} />
}
