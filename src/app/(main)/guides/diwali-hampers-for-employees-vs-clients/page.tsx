import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { notFound } from 'next/navigation'
import { isPublished } from '@/lib/publishGate'
import DiwaliHampersRecipientClient from '@/components/pages/DiwaliHampersRecipientClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

const PUBLISH_DATE = '2026-09-29'

export const metadata: Metadata = buildMetadata({
  title: 'Diwali Hampers: Employees vs Clients vs VIPs | MintBox',
  description: 'How to budget Diwali hampers by recipient: employees (₹500 to 2,000), clients (₹2,000 to 3,500+) and VIPs (bespoke). Three hamper tiers, lead times and MOQs.',
  path: '/guides/diwali-hampers-for-employees-vs-clients',
  type: 'article',
  ogTitle: 'Diwali Hampers for Employees vs Clients vs VIPs (2026)',
})

export const revalidate = 3600

export default async function DiwaliHampersRecipientPage() {
  if (!isPublished(PUBLISH_DATE)) {
    notFound()
  }

  const { products, categories } = await loadStorefront({ limit: 500 }, 'diwali-hampers-for-employees-vs-clients')


  return <DiwaliHampersRecipientClient products={products} categories={categories} />
}
