import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import SuppliersClient from '@/components/pages/SuppliersClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gift Suppliers in Bangalore 2026 | MintBox',
  description: 'Find trusted corporate gift suppliers in Bangalore. MintBox offers branded, customised bulk corporate gifts with GST invoicing and pan-India delivery.',
  path: '/bangalore-corporate-gifting/suppliers',
  type: 'article',
})

export const revalidate = 3600

export default async function SuppliersPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'bangalore-suppliers')

  return <SuppliersClient products={products} categories={categories} />
}
