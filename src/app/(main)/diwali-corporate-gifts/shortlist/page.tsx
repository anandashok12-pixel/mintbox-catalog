import type { Metadata } from 'next'
import DiwaliShortlistClient from '@/components/pages/DiwaliShortlistClient'

export const metadata: Metadata = {
  title: 'Your Diwali Gift Shortlist | MintBox',
  description:
    'A printable shortlist of the Diwali hampers and gifts in your MintBox pack, with prices and quantities to share with your team or request a quote.',
  // Per-visitor content from the session pack: nothing to index, but let
  // crawlers follow its links back into the catalogue.
  robots: { index: false, follow: true },
}

export default function DiwaliShortlistPage() {
  return <DiwaliShortlistClient />
}
