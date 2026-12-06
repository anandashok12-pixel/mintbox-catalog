import type { Metadata } from 'next'

export const SITE_URL = 'https://themintbox.in'

export interface OgImage {
  url: string
  width: number
  height: number
  alt: string
}

/**
 * Site-wide share image. A stable copy of src/app/(main)/opengraph-image.jpg:
 * the file-convention URL carries a build hash, so pages that set their own
 * image list can't reference it.
 */
export const DEFAULT_OG_IMAGE: OgImage = {
  url: '/og-default.jpg',
  width: 1200,
  height: 630,
  alt: 'MintBox premium corporate gifting: curated hampers, onboarding kits and Diwali gifts',
}

export interface PageSeo {
  title: string
  description: string
  /** Route path, e.g. '/guides/corporate-gifting-budget'. Becomes the canonical and og:url. */
  path: string
  /** 'article' for guides, 'website' (default) for everything else. */
  type?: 'website' | 'article'
  /** Share image; defaults to DEFAULT_OG_IMAGE. */
  image?: OgImage
  /** Share-card copy when it should differ from the <title> / meta description. */
  ogTitle?: string
  ogDescription?: string
  robots?: Metadata['robots']
}

/**
 * Full metadata for a page. Next merges metadata shallowly: a page that sets
 * any `openGraph` object replaces the layout's whole object, which is how 29
 * pages lost og:image / og:type / og:url. Every page builds its metadata here
 * instead, so the Open Graph and Twitter tags are always complete.
 */
export function buildMetadata({
  title,
  description,
  path,
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  ogTitle = title,
  ogDescription = description,
  robots,
}: PageSeo): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: 'MintBox',
      locale: 'en_IN',
      type,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [{ url: image.url, alt: image.alt }],
    },
    ...(robots ? { robots } : {}),
  }
}
