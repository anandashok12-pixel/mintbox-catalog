import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import BudgetCorporateGiftsClient from '@/components/pages/BudgetCorporateGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Budget Corporate Gifts: Smart Gifting | MintBox',
  description: 'How to buy quality corporate gifts on a budget. Compare price tiers from ₹100 to ₹2,000, see what each level gets you and get bulk pricing. Free quote.',
  path: '/guides/budget-corporate-gifts',
  type: 'article',
})

export const revalidate = 3600

export default async function BudgetCorporateGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500, sort: 'price' }, 'budget-corporate-gifts')


  return <BudgetCorporateGiftsClient products={products} categories={categories} />
}
