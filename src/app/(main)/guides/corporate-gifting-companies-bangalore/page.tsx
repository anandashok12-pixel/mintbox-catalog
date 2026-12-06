import type { Metadata } from 'next'
import { buildMetadata, SITE_URL } from '@/lib/seo/buildMetadata'
import BangaloreGiftingCompaniesClient from '@/components/pages/BangaloreGiftingCompaniesClient'
import { DESCRIPTION, FAQ_ITEMS, HEADLINE, PAGE_PATH, VENDORS } from '@/components/pages/bangaloreCompaniesData'
import '../../content-pages.css'
import './companies.css'

export const metadata: Metadata = buildMetadata({
  title: 'Top 10 Corporate Gifting Companies in Bangalore: New Year 2027',
  description: DESCRIPTION,
  path: PAGE_PATH,
  type: 'article',
  ogTitle: HEADLINE,
  ogDescription: 'Who each Bangalore gifting company suits, minimum orders, New Year order dates and a budget calculator.',
})

export const revalidate = 3600

const URL = `${SITE_URL}${PAGE_PATH}`
const ORG_ID = `${SITE_URL}/#org`
const AUTHOR_ID = `${SITE_URL}/about#ashok-kumar-n`

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BlogPosting',
      '@id': `${URL}#article`,
      headline: HEADLINE,
      description: DESCRIPTION,
      datePublished: '2026-12-06T18:00:00+05:30',
      dateModified: '2026-12-06T18:00:00+05:30',
      inLanguage: 'en-IN',
      mainEntityOfPage: URL,
      image: `${SITE_URL}/og-default.jpg`,
      about: ['Corporate gifting', 'New Year corporate gifts', 'Bangalore'],
      author: { '@id': AUTHOR_ID },
      publisher: { '@id': ORG_ID },
    },
    {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      name: 'Ashok Kumar N',
      jobTitle: 'Founder, MintBox',
      url: `${SITE_URL}/about`,
      image: `${SITE_URL}/ashok-kumar-n.jpg`,
      worksFor: { '@id': ORG_ID },
      description:
        'Founder of MintBox. Twenty years in the Indian Air Force, then project and operations leadership at HCL Infosystems, GE Power, Sodexo and Updater Services (UDS), where he rose to AVP Operations.',
      knowsAbout: ['Corporate gifting', 'Operations management', 'Logistics'],
    },
    {
      '@type': ['Organization', 'LocalBusiness'],
      '@id': ORG_ID,
      name: 'MintBox',
      url: SITE_URL,
      logo: `${SITE_URL}/mintbox-logo.webp`,
      image: `${SITE_URL}/mintbox-logo.webp`,
      foundingDate: '2025',
      email: 'hello@themintbox.in',
      telephone: '+91-9886537631',
      priceRange: '₹400 onwards per gift',
      founder: { '@id': AUTHOR_ID },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '2nd Floor, Sobha Alexander Plaza, 16/2, Commissariat Road, Ashok Nagar',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        postalCode: '560025',
        addressCountry: 'IN',
      },
      areaServed: ['Bengaluru', 'Karnataka', 'India'],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
        { '@type': 'ListItem', position: 3, name: 'Corporate gifting companies in Bangalore', item: URL },
      ],
    },
    {
      '@type': 'ItemList',
      name: 'Top 10 corporate gifting companies in Bangalore',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: VENDORS.length,
      itemListElement: VENDORS.map(v => ({
        '@type': 'ListItem',
        position: v.rank,
        name: v.name,
        url: v.mintbox ? `${SITE_URL}/` : `${URL}#${v.id}`,
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
}

export default function CorporateGiftingCompaniesBangalorePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <BangaloreGiftingCompaniesClient />
    </>
  )
}
