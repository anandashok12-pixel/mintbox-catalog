import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import WhatToGiftClient from '@/components/pages/WhatToGiftClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'What to Gift Employees: Corporate Gift Ideas | MintBox',
  description: 'Discover what to gift employees for Diwali, work anniversaries, and appreciation events. Curated corporate gift ideas from MintBox, Bangalore.',
  path: '/guides/what-to-gift-employees',
  type: 'article',
})

export const revalidate = 3600

export default async function WhatToGiftPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'what-to-gift-employees')

  return <WhatToGiftClient products={products} categories={categories} />
}
