import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { notFound } from 'next/navigation'
import { isPublished } from '@/lib/publishGate'
import DiwaliGiftsByBudgetClient from '@/components/pages/DiwaliGiftsByBudgetClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

const PUBLISH_DATE = '2026-09-27'

export const metadata: Metadata = buildMetadata({
  title: '15 Diwali Gift Ideas for Employees by Budget | MintBox',
  description: '15 Diwali gift ideas for employees in 5 budget bands, from under ₹500 to ₹3,500+. Personalisation tips, packaging ideas, MOQs and lead times for bulk orders.',
  path: '/guides/diwali-gifts-for-employees-by-budget',
  type: 'article',
  ogTitle: '15 Diwali Gift Ideas for Employees by Budget (2026)',
})

export const revalidate = 3600

export default async function DiwaliGiftsByBudgetPage() {
  if (!isPublished(PUBLISH_DATE)) {
    notFound()
  }

  const { products, categories } = await loadStorefront({ limit: 500 }, 'diwali-gifts-for-employees-by-budget')


  return <DiwaliGiftsByBudgetClient products={products} categories={categories} />
}
