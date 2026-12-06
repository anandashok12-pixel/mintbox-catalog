import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import HowToChooseClient from '@/components/pages/HowToChooseClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'How to Choose Corporate Gifts: 2026 Guide | MintBox',
  description: 'Step-by-step guide to picking the right corporate gifts - by occasion, recipient, budget, and customisation. Avoid common mistakes. 200+ options from MintBox.',
  path: '/guides/how-to-choose-corporate-gifts',
  type: 'article',
})

export const revalidate = 3600

export default async function HowToChoosePage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'how-to-choose-corporate-gifts')


  return <HowToChooseClient products={products} categories={categories} />
}
