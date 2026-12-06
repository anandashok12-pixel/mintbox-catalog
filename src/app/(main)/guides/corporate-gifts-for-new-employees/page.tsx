import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import NewEmployeeGiftsClient from '@/components/pages/NewEmployeeGiftsClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifts for New Employees | Welcome Kits | MintBox',
  description: 'Create the perfect new employee welcome kit. Branded onboarding gifts from ₹500 that make a strong first impression. Bulk from 10 units, pan-India delivery.',
  path: '/guides/corporate-gifts-for-new-employees',
  type: 'article',
})

export const revalidate = 3600

export default async function NewEmployeeGiftsPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'corporate-gifts-for-new-employees')

  return <NewEmployeeGiftsClient products={products} categories={categories} />
}
