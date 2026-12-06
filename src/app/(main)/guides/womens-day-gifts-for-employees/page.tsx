import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import WomensDayGiftsClient from '@/components/pages/WomensDayGiftsClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: '15 Women\'s Day Gift Ideas for Employees (2026) | MintBox',
  description:
    '15 thoughtful Women\'s Day gift ideas for employees in 2026 - wellness hampers, workshops and desk upgrades, plus what to avoid so it never feels tokenistic.',
  path: '/guides/womens-day-gifts-for-employees',
  type: 'article',
})
export const revalidate = 3600

export default async function WomensDayGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'womens-day-gifts-for-employees')
  return <WomensDayGiftsClient products={products} categories={categories} />
}
