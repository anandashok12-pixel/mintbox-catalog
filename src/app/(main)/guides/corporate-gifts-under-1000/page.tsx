import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BudgetGiftsClient from '@/components/pages/BudgetGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts Under ₹1,000: Options for 2026 | MintBox',
  description: 'Quality corporate gifts under ₹1,000. Browse mugs, notebooks, eco kits, and more. Bulk pricing from 10 units, logo customisation included. Pan-India delivery.',
  path: '/guides/corporate-gifts-under-1000',
  type: 'article',
  ogTitle: 'Corporate Gifts Under ₹1000 - MintBox',
  ogDescription: 'Best budget corporate gifts under ₹1,000 with bulk pricing and logo customisation.',
})

export const revalidate = 3600

export default async function BudgetGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 200, sort: 'price', maxPrice: 1000 }, 'budget-gifts')


  return <BudgetGiftsClient products={products} categories={categories} />
}
