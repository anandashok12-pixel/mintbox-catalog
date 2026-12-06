import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import TechGiftsCollectionClient from '@/components/pages/TechGiftsCollectionClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Tech Gifts: Gadgets for Teams | MintBox',
  description: 'Branded corporate tech gifts: wireless chargers, cable kits, laptop accessories and USB drives. Logo engraving from 10 units. Premium gifting for IT teams.',
  path: '/collections/tech-gifts',
  ogTitle: 'Corporate Tech Gifts: Gadgets & Accessories for Teams - MintBox',
  ogDescription: 'Branded corporate tech gifts - wireless chargers, cable kits, laptop accessories, USB drives, and more.',
})

export const revalidate = 3600

export default async function TechGiftsPage() {
  const data = await loadStorefront({ limit: 500 }, 'tech-gifts')
  let products = data.products
  const { categories } = data


  // Filter to tech-relevant categories only. No category slug/name contains
  // "tech", so the previous substring match never hit and the page fell back
  // to rendering the entire catalog (228 images).
  const TECH_SLUGS = ['electronics', 'audio', 'desktop-accessories']
  const techCatIds = new Set(
    categories.filter((c: any) => TECH_SLUGS.includes(c.slug)).map((c: any) => c.id),
  )
  if (techCatIds.size > 0) {
    products = products.filter((p: any) => {
      const catId = typeof p.category === 'object' ? p.category?.id : p.category
      return techCatIds.has(catId)
    })
  }

  return <TechGiftsCollectionClient products={products} />
}
