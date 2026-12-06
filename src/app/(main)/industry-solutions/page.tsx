import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import IndustrySolutionsHubClient from '@/components/pages/IndustrySolutionsHubClient'
import '../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Solutions by Industry | MintBox',
  description: 'Corporate gifting solutions tailored by industry - startups, tech companies, and more. Find the gifting approach that fits how your business works.',
  path: '/industry-solutions',
  ogDescription: 'Industry-specific corporate gifting solutions from MintBox - startups, tech companies, and more.',
})

export default function IndustrySolutionsPage() {
  return <IndustrySolutionsHubClient />
}
