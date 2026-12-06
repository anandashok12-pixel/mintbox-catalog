import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BudgetUnder100Client from '@/components/pages/BudgetUnder100Client'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts Under ₹100: Bulk Ideas 2026 | MintBox',
  description: 'Best corporate gifts under ₹100 for large events and giveaways. Pens, seed packets, badges and stickers, logo-printed from 10 units. Pan-India bulk delivery.',
  path: '/guides/corporate-gifts-under-100',
  type: 'article',
  ogTitle: 'Corporate Gifts Under ₹100 - MintBox',
  ogDescription: 'Best affordable corporate gifts under ₹100 for bulk events and large-scale giveaways.',
})

export const revalidate = 3600

export default async function BudgetUnder100Page() {
  const { products, categories } = await loadStorefront({ limit: 200, sort: 'price', maxPrice: 100 }, 'corporate-gifts-under-100')


  return <BudgetUnder100Client products={products} categories={categories} />
}
