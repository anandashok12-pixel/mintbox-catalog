import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import EtiquetteGuideClient from '@/components/pages/EtiquetteGuideClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Etiquette in India | MintBox Guide',
  description: 'Learn corporate gifting etiquette for India: timing, budgets, personalisation, cultural dos & don\'ts. A practical guide for HR, admin, and procurement teams.',
  path: '/guides/corporate-gifting-etiquette',
  type: 'article',
})

export const revalidate = 3600

export default async function EtiquetteGuidePage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifting-etiquette')

  return <EtiquetteGuideClient products={products} categories={categories} />
}
