import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import WorkAnniversaryClient from '@/components/pages/WorkAnniversaryClient'
import '../../content-pages.css'
import { loadStorefront } from '@/lib/storefrontData'

export const metadata: Metadata = buildMetadata({
  title: 'Work Anniversary Gifts for Employees | Ideas | MintBox',
  description: 'Celebrate work anniversaries with memorable corporate gifts. Ideas by milestone year from MintBox - personalised, branded, and GST-compliant.',
  path: '/guides/work-anniversary-gifts',
  type: 'article',
})

export const revalidate = 3600

export default async function WorkAnniversaryPage() {
  const { products, categories } = await loadStorefront({ limit: 500 }, 'work-anniversary-gifts')


  return <WorkAnniversaryClient products={products} categories={categories} />
}
