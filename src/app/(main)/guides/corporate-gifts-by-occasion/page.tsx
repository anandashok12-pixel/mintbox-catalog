import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { notFound } from 'next/navigation'
import { isPublished } from '@/lib/publishGate'
import GiftsByOccasionClient from '@/components/pages/GiftsByOccasionClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

const PUBLISH_DATE = '2026-10-02'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts by Occasion: A Planning Guide | MintBox',
  description: 'Match the gift to the moment: onboarding kits, festive hampers, and client appreciation gifts. Budget tiers, gift categories, MOQs and a bulk-order checklist.',
  path: '/guides/corporate-gifts-by-occasion',
  type: 'article',
  ogTitle: 'Corporate Gifts by Occasion: Onboarding, Festivals & Clients',
})

export const revalidate = 3600

export default async function GiftsByOccasionPage() {
  if (!isPublished(PUBLISH_DATE)) {
    notFound()
  }

  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifts-by-occasion')


  return <GiftsByOccasionClient products={products} categories={categories} />
}
