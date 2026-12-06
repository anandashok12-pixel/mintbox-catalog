import type { Metadata } from 'next'
import '../globals.css'
import './landing.css'
import { libreBaskerville } from './fonts'
import { AttributionTracker } from '@/components/AttributionTracker'
import { DEFAULT_OG_IMAGE } from '@/lib/seo/buildMetadata'

export const metadata: Metadata = {
  metadataBase: new URL('https://themintbox.in'),
  title: 'MintBox | Premium Corporate Gifting in India',
  description:
    'Curated corporate gifting packs for every occasion. Discover premium gifts, build your pack, and request custom pricing.',
  // './' resolves to each page's own URL, so every route gets a self-referencing canonical
  // unless it sets its own. The social image comes from opengraph-image.jpg in this folder.
  alternates: { canonical: './' },
  // Fallback only: content pages build complete tags with buildMetadata()
  // (src/lib/seo/buildMetadata.ts), since a page-level openGraph object
  // replaces this one wholesale.
  openGraph: {
    title: 'MintBox | Premium Corporate Gifting in India',
    description:
      'Curated corporate gifting packs for every occasion. Discover premium gifts, build your pack, and request custom pricing.',
    siteName: 'MintBox',
    type: 'website',
    locale: 'en_IN',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: { card: 'summary_large_image' },
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={libreBaskerville.variable}>
      <head>
        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-9EH5D2P9LL"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-9EH5D2P9LL');
              gtag('config', 'AW-18208220528');
              gtag('config', 'AW-18492677189');
              // Every tel: link on the site counts as a phone_click (GA4) and an Ads conversion
              document.addEventListener('click', function (e) {
                var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
                if (!a) return;
                gtag('event', 'phone_click', { link_url: a.getAttribute('href'), page_path: location.pathname });
                gtag('event', 'conversion', { send_to: 'AW-18492677189/qYbsCIrk248dEMW4__FE' });
              }, true);
            `,
          }}
        />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "wvlbsmgr45");
            `,
          }}
        />
        {/* Satoshi (body) is now self-hosted via @font-face in globals.css.
            Preload the primary weight to avoid a flash before it loads. */}
        <link
          rel="preload"
          href="/fonts/Satoshi-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <AttributionTracker />
        {children}
      </body>
    </html>
  )
}
