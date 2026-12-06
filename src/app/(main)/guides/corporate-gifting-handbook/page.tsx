import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import CorporateGiftingHandbookClient from '@/components/pages/CorporateGiftingHandbookClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Handbook: India Guide for 2026 | MintBox',
  description: 'The complete corporate gifting guide for Indian businesses - budgeting, choosing gifts, bulk ordering, customisation, and occasion planning. Updated for 2026.',
  path: '/guides/corporate-gifting-handbook',
  type: 'article',
  ogTitle: 'The Corporate Gifting Handbook (2026) - MintBox',
  ogDescription: 'Complete guide to corporate gifting for Indian businesses - budgeting, customisation, bulk orders, and occasion planning.',
})

export const revalidate = 3600

export default async function CorporateGiftingHandbookPage() {
  const { products, categories } = await loadStorefront({ limit: 200 }, 'corporate-gifting-handbook')


  return <CorporateGiftingHandbookClient products={products} categories={categories} />
}
