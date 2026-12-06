import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import SameDayDeliveryClient from '@/components/pages/SameDayDeliveryClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Same-Day Corporate Gift Delivery in Bangalore | MintBox',
  description: 'Same-day corporate gift delivery across Bangalore: Koramangala, Whitefield, Electronic City, HSR Layout. In-stock branded gifts in 4 to 6 hours. Get a quote.',
  path: '/bangalore-corporate-gifting/same-day-delivery',
})

export const revalidate = 3600

export default async function SameDayDeliveryPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'same-day-delivery')


  return <SameDayDeliveryClient products={products} categories={categories} />
}
