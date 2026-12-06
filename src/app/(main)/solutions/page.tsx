import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import SolutionsPageClient from './SolutionsPageClient'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Solutions - MintBox',
  description: 'Explore our custom corporate gifting solutions: onboarding kits, festive gifting hampers, work anniversary gifts, and client appreciation sets.',
  path: '/solutions',
})

export default function SolutionsPage() {
  return <SolutionsPageClient />
}
