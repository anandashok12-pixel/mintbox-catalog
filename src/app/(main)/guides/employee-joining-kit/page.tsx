import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { loadStorefront } from '@/lib/storefrontData'
import JoiningKitClient from '@/components/pages/JoiningKitClient'
import '../../content-pages.css'

export const metadata: Metadata = buildMetadata({
  title: 'Employee Joining Kit: 15 Must-Have Items + Checklist',
  description:
    'The complete employee joining kit checklist for 2026 - 15 must-have items across essentials, comfort, and culture tiers, with budgets from ₹800 to ₹3,000.',
  path: '/guides/employee-joining-kit',
  type: 'article',
})
export const revalidate = 3600

export default async function JoiningKitPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'employee-joining-kit')
  return <JoiningKitClient products={products} categories={categories} />
}
