import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import GiftingBudgetClient from '@/components/pages/GiftingBudgetClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Budget: How to Plan Your Spend | MintBox',
  description: 'How to plan a corporate gifting budget - by company size, occasion, and ROI. Includes budget templates, per-employee benchmarks, and bulk pricing guide.',
  path: '/guides/corporate-gifting-budget',
  type: 'article',
})

export const revalidate = 3600

export default async function GiftingBudgetPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifting-budget')


  return <GiftingBudgetClient products={products} categories={categories} />
}
