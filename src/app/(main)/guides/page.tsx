import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import GuidesHubClient from '@/components/pages/GuidesHubClient'
import '../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting Guides | MintBox',
  description: 'Browse all MintBox corporate gifting guides - budgets, Diwali & festive gifting, occasions, and strategy - for Indian businesses in 2026.',
  path: '/guides',
  ogDescription: 'All MintBox guides on budgets, festive gifting, occasions, and corporate gifting strategy for 2026.',
})

export default function GuidesPage() {
  return <GuidesHubClient />
}
