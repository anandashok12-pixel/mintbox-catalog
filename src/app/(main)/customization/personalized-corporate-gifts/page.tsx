import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import PersonalizedGiftsClient from '@/components/pages/PersonalizedGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Personalised Corporate Gifts: On-Brand Gifting | MintBox',
  description: 'Custom-branded corporate gifts with logo printing, laser engraving and embroidery. Minimum 10 units. Free mockup in 48 hours. Pan-India delivery.',
  path: '/customization/personalized-corporate-gifts',
  ogTitle: 'Personalised Corporate Gifts - MintBox',
  ogDescription: 'Make every corporate gift on-brand with logo printing, engraving and custom packaging.',
})

export const revalidate = 3600

export default async function PersonalizedCorporateGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 200, customisable: true }, 'personalized-gifts')


  return <PersonalizedGiftsClient products={products} categories={categories} />
}
