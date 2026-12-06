import { AboutPageClient } from '@/components/AboutPageClient'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { getPageGlobal, loadOrFallback } from '@/lib/storefrontData'

export const revalidate = 3600

const FALLBACK_TITLE = 'About MintBox | Premium Corporate Gifting in India'
const FALLBACK_DESCRIPTION =
  'Learn why MintBox was built, what we stand for, and how we deliver premium corporate gifting with transparent pricing and reliable Pan-India fulfillment.'

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadOrFallback('about', () => getPageGlobal('about-page'), {} as any)
  return buildMetadata({
    title: data?.seo?.metaTitle || FALLBACK_TITLE,
    description: data?.seo?.metaDescription || FALLBACK_DESCRIPTION,
    path: '/about',
  })
}

export default async function AboutPage() {
  const data = await loadOrFallback('about', () => getPageGlobal('about-page'), {} as any)
  return <AboutPageClient data={data} />
}
