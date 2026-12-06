import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import AppreciationGiftsClient from '@/components/pages/AppreciationGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '15 Employee Appreciation Gift Ideas (2026) | MintBox',
  description:
    '15 employee appreciation gift ideas mapped to spot, quarterly, and annual awards with ₹ budgets - plus how to build an R&R gifting calendar that actually lasts.',
  path: '/guides/employee-appreciation-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function AppreciationGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'employee-appreciation-gifts')
  return <AppreciationGiftsClient products={products} categories={categories} />
}
