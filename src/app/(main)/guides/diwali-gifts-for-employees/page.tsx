import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import DiwaliEmployeesClient from '@/components/pages/DiwaliEmployeesClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Diwali Gifts for Employees 2026: Ideas & Planning | MintBox',
  description: 'Thoughtful Diwali gifts for employees: bulk hampers, personalised sets and sweet kits from under ₹500/head. Plan 3 to 4 weeks early. GST invoicing. Pan-India.',
  path: '/guides/diwali-gifts-for-employees',
  type: 'article',
  ogTitle: 'Diwali Gifts for Employees 2026: Ideas, Budget & Planning | MintBox',
})

export const revalidate = 3600

export default async function DiwaliEmployeesPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'diwali-gifts-for-employees')


  return <DiwaliEmployeesClient products={products} categories={categories} />
}
