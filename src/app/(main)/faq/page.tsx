import { FAQPage } from '@/components/FAQPage'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { getPageGlobal, loadOrFallback } from '@/lib/storefrontData'

export const revalidate = 3600

const FALLBACK_TITLE = 'MintBox FAQ | Corporate Gifting, MOQ, Branding, Delivery'
const FALLBACK_DESCRIPTION =
  'Answers to common corporate gifting questions: minimum order, branding, timelines, delivery coverage, pricing and customisation at MintBox.'

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadOrFallback('faq', () => getPageGlobal('faq-page'), {} as any)
  return buildMetadata({
    title: data?.seo?.metaTitle || FALLBACK_TITLE,
    description: data?.seo?.metaDescription || FALLBACK_DESCRIPTION,
    path: '/faq',
  })
}

export default async function FAQRoute() {
  const data = await loadOrFallback('faq', () => getPageGlobal('faq-page'), {} as any)
  return <FAQPage data={data} />
}
