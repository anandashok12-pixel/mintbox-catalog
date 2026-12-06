import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import ElectronicGiftsClient from '@/components/pages/ElectronicGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '15 Electronic Corporate Gifts Employees Use (2026)',
  description:
    'Electronic corporate gifts employees actually use - earbuds, power banks, smartwatches and more with ₹ price ranges, branding notes, and bulk buying tips.',
  path: '/guides/electronic-corporate-gifts',
  type: 'article',
})
export const revalidate = 3600

export default async function ElectronicGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'electronic-corporate-gifts')
  return <ElectronicGiftsClient products={products} categories={categories} />
}
