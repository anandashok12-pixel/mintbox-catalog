import type { Metadata } from 'next'
import { LandingPage } from '@/components/LandingPage'
import { buildMetadata } from '@/lib/seo/buildMetadata'

export const metadata: Metadata = buildMetadata({
  title: 'MintBox | Premium Corporate Gifting in India',
  description:
    'MintBox is a Bengaluru corporate gifting partner: curated festive hampers, branded onboarding kits and premium gifts, with transparent bulk pricing.',
  path: '/',
})

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'MintBox',
  url: 'https://themintbox.in',
  logo: 'https://themintbox.in/mintbox-logo.webp',
  description:
    'Premium corporate gifting packs for every occasion: curated, customized and delivered across India.',
  telephone: '+919886537631',
  email: 'hello@themintbox.in',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Bangalore',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
  },
  sameAs: [
    'https://www.instagram.com/themintbox.in',
    'https://www.linkedin.com/company/themintbox',
  ],
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'MintBox',
  url: 'https://themintbox.in',
  description: 'Premium corporate gifting packs for every occasion.',
  publisher: {
    '@type': 'Organization',
    name: 'MintBox',
    url: 'https://themintbox.in',
  },
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <LandingPage />
    </>
  )
}
