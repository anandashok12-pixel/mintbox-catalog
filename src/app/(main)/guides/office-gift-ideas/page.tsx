import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import OfficeGiftIdeasClient from '@/components/pages/OfficeGiftIdeasClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '20 Office Gift Ideas for Every Occasion (2026)',
  description:
    'Office gift ideas for every occasion - everyday appreciation, festivals, milestones, and team events, with ₹ budgets per occasion and bulk ordering tips.',
  path: '/guides/office-gift-ideas',
  type: 'article',
})
export const revalidate = 3600

export default async function OfficeGiftIdeasPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'office-gift-ideas')
  return <OfficeGiftIdeasClient products={products} categories={categories} />
}
