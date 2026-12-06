import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import TechCompaniesClient from '@/components/pages/TechCompaniesClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts for Tech Companies: Top Picks | MintBox',
  description: 'Premium corporate gifts for IT and tech companies - branded tech accessories, quality drinkware, eco kits. Bulk orders, GST invoicing. Bangalore & Pan-India.',
  path: '/industry-solutions/tech-companies',
})

export const revalidate = 3600

export default async function TechCompaniesPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'tech-companies')


  return <TechCompaniesClient products={products} categories={categories} />
}
