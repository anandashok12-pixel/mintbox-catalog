import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import WelcomeKitClient from '@/components/pages/WelcomeKitClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Employee Welcome Kits: Onboarding Gift Sets | MintBox',
  description: 'Branded employee welcome kits for Day 1 onboarding: notebooks, bottles, tees and more. MOQ from 10 units, custom logo included. Pan-India delivery.',
  path: '/collections/employee-welcome-kit',
  ogTitle: 'Employee Welcome Kits: Onboarding Gift Sets - MintBox',
  ogDescription: 'Branded employee welcome kits for Day 1 onboarding - notebooks, bottles, tees, and more.',
})

export const revalidate = 3600

export default async function WelcomeKitPage() {
  const data = await loadStorefront({ limit: 500 }, 'employee-welcome-kit')
  let products = data.products
  const { categories } = data


  // Filter to welcome-kit-relevant categories. No category slug/name contains
  // "welcome", so the previous substring match never hit and the page fell
  // back to rendering the entire catalog.
  const WELCOME_KIT_SLUGS = ['stationery-writing', 'drinkware', 'desktop-accessories', 'bags-travel-accessories', 'apparel']
  const matchedCatIds = new Set(
    categories.filter((c: any) => WELCOME_KIT_SLUGS.includes(c.slug)).map((c: any) => c.id),
  )
  if (matchedCatIds.size > 0) {
    products = products.filter((p: any) => {
      const catId = typeof p.category === 'object' ? p.category?.id : p.category
      return matchedCatIds.has(catId)
    })
  }

  return <WelcomeKitClient products={products} />
}
