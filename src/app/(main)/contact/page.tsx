import { ContactPageClient } from '@/components/ContactPageClient'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { getPageGlobal, loadOrFallback } from '@/lib/storefrontData'

export const revalidate = 3600

const FALLBACK_TITLE = 'Contact MintBox | Request a Corporate Gifting Quote'
const FALLBACK_DESCRIPTION =
  'Contact MintBox to plan onboarding kits, festive gifting, client gifts, and team hampers. Share your team size, occasion, and budget to get a curated quote.'

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadOrFallback('contact', () => getPageGlobal('contact-page'), {} as any)
  return buildMetadata({
    title: data?.seo?.metaTitle || FALLBACK_TITLE,
    description: data?.seo?.metaDescription || FALLBACK_DESCRIPTION,
    path: '/contact',
  })
}

export default async function ContactPage() {
  const data = await loadOrFallback('contact', () => getPageGlobal('contact-page'), {} as any)
  return <ContactPageClient data={data} />
}
