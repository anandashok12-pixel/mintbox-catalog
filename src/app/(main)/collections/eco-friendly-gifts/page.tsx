import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import EcoFriendlyClient from '@/components/pages/EcoFriendlyClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Eco-Friendly Corporate Gifts: Sustainable Gifting | MintBox',
  description: 'Sustainable corporate gifts - seed paper notebooks, bamboo pens, jute bags, and recycled kits. ESG-aligned gifting from ₹150/unit. Bangalore & Pan-India.',
  path: '/collections/eco-friendly-gifts',
})

export const revalidate = 3600

export default async function EcoFriendlyPage() {
  const data = await loadStorefront({ limit: 500 }, 'eco-friendly-gifts')
  let products = data.products
  const { categories } = data


  // No "eco" category exists, so the previous substring match never hit and
  // the page fell back to rendering the entire catalog. Eco products are
  // spread across categories (cork drinkware, bamboo pens, planters, jute
  // baskets...), so match on material/eco keywords in name + features.
  const ECO_KEYWORDS =
    /\b(eco|ecodesk|bamboo|jute|cork|recycled|sustainable|plantable|planter|plant|biodegradable|terracotta|wooden|copper)\b/i
  products = products.filter((p: any) => {
    const features = Array.isArray(p.features) ? p.features.map((f: any) => f?.feature ?? '').join(' ') : ''
    return ECO_KEYWORDS.test(`${p.name ?? ''} ${features}`)
  })

  return <EcoFriendlyClient products={products} categories={categories} />
}
