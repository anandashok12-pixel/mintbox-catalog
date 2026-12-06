import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import MementoIdeasClient from '@/components/pages/MementoIdeasClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '12 Corporate Memento & Award Ideas for Events (2026)',
  description:
    '12 corporate memento and award ideas for annual days, sales awards, and farewells - crystal, wood, acrylic, and eco options with prices and engraving tips.',
  path: '/guides/corporate-memento-ideas',
  type: 'article',
})
export const revalidate = 3600

export default async function MementoIdeasPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-memento-ideas')
  return <MementoIdeasClient products={products} categories={categories} />
}
