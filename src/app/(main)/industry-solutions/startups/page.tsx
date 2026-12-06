import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import StartupsIndustryClient from '@/components/pages/StartupsIndustryClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts for Startups: Culture-Fit Ideas | MintBox',
  description: 'Corporate gifting for startups: onboarding kits, team swag and investor gifts. Budget-conscious, brand-forward and fast. MOQ from 10 units.',
  path: '/industry-solutions/startups',
})

export const revalidate = 3600

export default async function StartupsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'startups')


  return <StartupsIndustryClient products={products} categories={categories} />
}
