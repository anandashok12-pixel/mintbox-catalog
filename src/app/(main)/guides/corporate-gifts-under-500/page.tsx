import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BudgetUnder500Client from '@/components/pages/BudgetUnder500Client'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts Under ₹500: Best Budget Picks 2026 | MintBox',
  description: 'Quality corporate gifts under ₹500 with logo printing. Budget picks from ₹75/unit: notebooks, bottles, eco kits. Bulk pricing from 10 units. Pan-India delivery.',
  path: '/guides/corporate-gifts-under-500',
  type: 'article',
  ogTitle: 'Corporate Gifts Under ₹500 - MintBox',
  ogDescription: 'Best budget corporate gifts under ₹500 with bulk pricing and logo printing.',
})

export const revalidate = 3600

export default async function BudgetUnder500Page() {
  const { products, categories } = await loadStorefront({ limit: 200, sort: 'price', maxPrice: 500 }, 'corporate-gifts-under-500')


  return <BudgetUnder500Client products={products} categories={categories} />
}
