import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import DiwaliCorporateClient from '@/components/pages/DiwaliCorporateClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Diwali Corporate Gifts 2026: Ideas by Budget | MintBox',
  description: 'Diwali corporate gifts for 2026: hampers, drinkware, sweets and eco sets. Five budget tiers from under ₹500 to ₹3,500+ per head. Order by 25 Oct.',
  path: '/guides/diwali-corporate-gifts',
  type: 'article',
  ogTitle: 'Diwali Corporate Gifts 2026: Best Ideas for Every Budget | MintBox',
})

export const revalidate = 3600

export default async function DiwaliCorporatePage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'diwali-corporate-gifts')


  return <DiwaliCorporateClient products={products} categories={categories} />
}
