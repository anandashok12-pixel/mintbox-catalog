import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buildMetadata, SITE_URL } from '@/lib/seo/buildMetadata'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import FAQSection from '@/components/content/FAQSection'
import '../content-pages.css'
import './report.css'

const PAGE_PATH = '/corporate-gifting-report-2026'
const URL = `${SITE_URL}${PAGE_PATH}`
const ORG_ID = `${SITE_URL}/#org`
const AUTHOR_ID = `${SITE_URL}/about#ashok-kumar-n`
const PUBLISHED = '2026-12-07'
const HEADLINE = 'Corporate Gifting in India 2026: What 362 Buyers Asked For'
const DESCRIPTION =
  'Original data from 362 buyers on corporate gifting in India: budget per gift, how far ahead companies order, popular gifts for employees and more.'
const SHARE_DESCRIPTION =
  'Median gift ₹900, 56% of companies order in the final three weeks, and 48% of buyers now find vendors through AI assistants.'

export const metadata: Metadata = buildMetadata({
  title: 'Corporate Gifting in India 2026: Budgets, Trends and Data',
  description: DESCRIPTION,
  path: PAGE_PATH,
  type: 'article',
  ogTitle: 'Corporate Gifting in India: The MintBox 2026 Report',
  ogDescription: SHARE_DESCRIPTION,
  image: {
    url: '/reports/2026/corporate-gift-budget-per-employee.png',
    width: 1520,
    height: 760,
    alt: 'Bar chart: 57% of shortlisted corporate gifts in India cost under ₹1,000 each',
  },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
})

export const revalidate = 86400

interface Chart {
  file: string
  width: number
  height: number
  alt: string
  caption: string
  embedAlt: string
}

const CHARTS = {
  leadTime: {
    file: 'gifting-lead-time',
    width: 1520,
    height: 760,
    alt: 'Bar chart: 56% of companies first enquired about corporate gifts in the final three weeks before they needed them; 24% did so two weeks ahead and only 5% more than six weeks ahead.',
    caption: 'First enquiries from 315 festive-season buyers, by weeks before the gifting date.',
    embedAlt: 'How far ahead companies plan corporate gifting, MintBox 2026',
  },
  budget: {
    file: 'corporate-gift-budget-per-employee',
    width: 1520,
    height: 760,
    alt: 'Bar chart of corporate gift budget per employee in India: 19% of shortlists under ₹500, 37% at ₹500 to ₹999, 22% at ₹1,000 to ₹1,499, 9% at ₹1,500 to ₹1,999, 9% at ₹2,000 to ₹3,499 and 3% at ₹3,500 or more.',
    caption: '201 shortlists by average price per gift.',
    embedAlt: 'Corporate gift budget per employee in India, MintBox 2026',
  },
  popular: {
    file: 'popular-corporate-gifts',
    width: 1520,
    height: 772,
    alt: 'Bar chart of the most popular corporate gifts for employees in India: drinkware in 58% of shortlists, dry fruits, sweets and chocolate 38%, eco-friendly materials 38%, desk and stationery 30%, tech gadgets 18%, decor 15%, copper 10%.',
    caption: 'Share of 201 shortlists containing each type. A shortlist can contain several types, so shares add up to more than 100%.',
    embedAlt: 'Most popular corporate gifts for employees in India, MintBox 2026',
  },
  requests: {
    file: 'corporate-gift-requests',
    width: 1520,
    height: 620,
    alt: 'Bar chart of corporate gift requests: 41% asked for their logo or company name, 28% gave a delivery deadline, 13% needed delivery to several cities or homes, 12% wanted a greeting card or message and 7% asked for a discount.',
    caption: 'Share of 202 buyers who wrote a message with their enquiry. A message can raise several requests.',
    embedAlt: 'What companies ask for in corporate gifts, MintBox 2026',
  },
  sources: {
    file: 'how-buyers-find-gifting-vendors',
    width: 1520,
    height: 696,
    alt: 'Bar chart of how buyers found a corporate gifting vendor: AI assistants 48%, direct or untracked 17%, Google search 17%, Google Ads 9%, Bing and Yahoo 8%, referral links 1%.',
    caption: 'Share of 339 buyers by first recorded source, 16 September to 4 December 2026.',
    embedAlt: 'How companies find corporate gifting vendors, MintBox 2026',
  },
} satisfies Record<string, Chart>

const FAQ_ITEMS = [
  {
    q: 'How much do companies in India spend on corporate gifts per employee?',
    a: "In MintBox's 2026 data, the median corporate gift shortlisted by companies cost ₹900. Half of all shortlists fell between ₹520 and ₹1,400 per gift, 57% were under ₹1,000 and 12% were ₹2,000 or more.",
  },
  {
    q: 'How far in advance should you order corporate gifts?',
    a: 'Six to eight weeks before the gifts must arrive leaves time for branding, samples and delivery to several cities. In 2026, 56% of companies only started looking in the final three weeks, and the median company enquired 18 days before its gifting date.',
  },
  {
    q: 'What are the most popular corporate gifts for employees in India?',
    a: 'Drinkware such as bottles, mugs and flasks appeared in 58% of 2026 shortlists. Dry fruits, sweets and chocolate appeared in 38%, eco-friendly products in 38%, and desk and stationery items in 30%. 84% of companies chose a curated hamper or combo rather than a single product.',
  },
  {
    q: 'Can corporate gifts be branded with a company logo?',
    a: 'Yes. Branding is the most common request: 41% of companies that wrote to MintBox asked for their logo or company name on the gift box or items. Ask your vendor which items can carry the logo, the branding method, the artwork format and any added cost or lead time.',
  },
  {
    q: 'How many gifts do companies usually order?',
    a: 'Most orders are small. The median shortlist in 2026 held 20 gifts and 61% held 25 or fewer. Only 8% went above 100 gifts.',
  },
  {
    q: 'How do companies find corporate gifting vendors?',
    a: 'In 2026, 48% of buyers with a recorded source reached MintBox from AI assistants, mostly ChatGPT. Google search, Bing, Yahoo and Google Ads together accounted for 34%.',
  },
]

const TOC = [
  ['about-the-data', 'About the data'],
  ['why-companies-give-gifts', 'Why companies give corporate gifts'],
  ['how-far-ahead', 'How far ahead companies plan corporate gifting'],
  ['budget-per-gift', 'Corporate gift budget per employee'],
  ['order-size', 'How many gifts companies order'],
  ['popular-gifts', 'The most popular corporate gifts for employees'],
  ['what-buyers-ask-for', 'Branding and other requests'],
  ['how-buyers-find-vendors', 'How companies find corporate gifting vendors'],
  ['planning-checklist', 'A planning checklist for any gifting occasion'],
  ['faq', 'Frequently asked questions'],
  ['cite', 'How to cite this report'],
] as const

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${URL}#article`,
      headline: HEADLINE,
      description:
        'Original data on corporate gifting in India in 2026: budget per gift, planning lead times, popular corporate gifts for employees, branding requests and how buyers find gifting vendors.',
      image: Object.values(CHARTS).map(c => `${SITE_URL}/reports/2026/${c.file}.png`),
      datePublished: `${PUBLISHED}T10:00:00+05:30`,
      dateModified: `${PUBLISHED}T10:00:00+05:30`,
      inLanguage: 'en-IN',
      mainEntityOfPage: URL,
      about: ['Corporate gifting', 'Corporate gifts for employees', 'Employee recognition in India'],
      author: { '@id': AUTHOR_ID },
      publisher: { '@id': ORG_ID },
    },
    {
      '@type': 'Dataset',
      '@id': `${URL}#dataset`,
      name: 'MintBox Corporate Gifting Enquiries, India, 2026',
      description:
        'Aggregated data from 418 corporate gifting enquiries sent by 362 buyers to MintBox between 25 May and 4 December 2026: per-gift budgets, order sizes, product categories, occasions, requests and traffic sources.',
      creator: { '@id': ORG_ID },
      temporalCoverage: '2026-05-25/2026-12-04',
      spatialCoverage: 'India',
      variableMeasured: [
        'Average price per gift',
        'Gifts per order',
        'Product category',
        'Gifting occasion',
        'Weeks between enquiry and gifting date',
        'Traffic source',
      ],
      isAccessibleForFree: true,
      license: 'https://creativecommons.org/licenses/by/4.0/',
      url: URL,
    },
    {
      '@type': 'Person',
      '@id': AUTHOR_ID,
      name: 'Ashok Kumar N',
      jobTitle: 'Founder and Director, MintBox',
      url: `${SITE_URL}/about`,
      image: `${SITE_URL}/ashok-kumar-n.jpg`,
      worksFor: { '@id': ORG_ID },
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
      founder: { '@id': AUTHOR_ID },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '2nd Floor, Sobha Alexander Plaza, 16/2, Commissariat Road, Ashok Nagar',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        postalCode: '560025',
        addressCountry: 'IN',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Corporate Gifting Report 2026', item: URL },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${URL}#faq`,
      mainEntity: FAQ_ITEMS.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
}

function ChartFigure({ chart }: { chart: Chart }) {
  const src = `/reports/2026/${chart.file}.png`
  const embed =
    `<a href="${URL}"><img src="${SITE_URL}${src}" alt="${chart.embedAlt}" width="760"></a>` +
    `<p>Source: <a href="${URL}">MintBox Corporate Gifting Report 2026</a></p>`
  return (
    <figure className="mbr-figure">
      <Image
        src={src}
        width={chart.width}
        height={chart.height}
        alt={chart.alt}
        sizes="(max-width: 860px) 100vw, 760px"
      />
      <figcaption>{chart.caption} Source: MintBox Corporate Gifting Report 2026.</figcaption>
      <details className="mbr-embed">
        <summary>Use this chart on your site</summary>
        <textarea readOnly aria-label="Embed code" defaultValue={embed} />
      </details>
    </figure>
  )
}

export default function CorporateGiftingReport2026Page() {
  return (
    <div className="cp-wrapper mbr">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <Navbar />

      <section className="cp-hero">
        <div className="cp-hero-pattern" aria-hidden="true" />
        <div className="cp-hero-inner--full mbr-hero">
          <nav className="cp-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="cp-breadcrumb-sep">›</span>
            <span className="cp-breadcrumb-current">Corporate Gifting Report 2026</span>
          </nav>
          <div className="cp-hero-eyebrow">MintBox Research · 2026 edition</div>
          <h1 className="cp-hero-title">
            Corporate Gifting in India 2026:{' '}<br />
            <em>What 362 Buyers Asked For</em>
          </h1>
          <div className="cp-hero-rule" />
          <p className="cp-hero-sub mbr-lede">
            Companies buying corporate gifts in India plan late, keep budgets under ₹1,000 a gift, want their brand
            on it, and increasingly start their search in an AI assistant. This report shows the numbers behind each
            of those findings.
          </p>
          <div className="mbr-byline">
            <Image src="/ashok-kumar-n.jpg" alt="" width={48} height={48} className="mbr-avatar" />
            <span>
              By <a href="/about" rel="author">Ashok Kumar N</a>, Founder and Director, MintBox<br />
              Published <time dateTime={PUBLISHED}>7 December 2026</time> · Based on 418 enquiries, May to December 2026
            </span>
          </div>
        </div>
      </section>

      <main className="cp-section cp-section--white">
        <div className="cp-container--narrow mbr-body">
          <section className="mbr-stats" aria-labelledby="key-stats">
            <h2 id="key-stats">Key corporate gifting statistics for 2026</h2>
            <ul>
              <li>The median corporate gift shortlisted in India cost <strong>₹900</strong>.</li>
              <li><strong>57%</strong> of shortlisted gifts cost under ₹1,000 each; <strong>12%</strong> cost ₹2,000 or more.</li>
              <li><strong>56%</strong> of companies first enquired in the final three weeks before they needed gifts. The median lead time was <strong>18 days</strong>.</li>
              <li>The median order held <strong>20 gifts</strong>; only <strong>8%</strong> went above 100.</li>
              <li>Drinkware appeared in <strong>58%</strong> of shortlists, the most of any category.</li>
              <li><strong>84%</strong> of companies chose a curated hamper or combo over a single product.</li>
              <li><strong>41%</strong> of companies that wrote a message asked for their logo or company name on the gift.</li>
              <li><strong>48%</strong> of buyers found MintBox through an AI assistant, more than all search engines and search ads combined (34%).</li>
            </ul>
          </section>

          <nav className="mbr-toc" aria-label="Contents">
            <p>Contents</p>
            <ol>
              {TOC.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
            </ol>
          </nav>

          <section id="about-the-data">
            <h2>About the data</h2>
            <p>This report is built from 418 gifting enquiries that 362 companies and individuals sent to MintBox, a Bengaluru corporate gifting company, between 25 May and 4 December 2026. 88% were for festive gifting, the busiest season of the year. The rest covered events, onboarding kits, client gifting, year-end gifts and weddings.</p>
            <ul>
              <li><strong>One count per buyer.</strong> Enquiries from the same email address or phone number were merged. Internal test entries were removed.</li>
              <li><strong>Shortlists.</strong> 201 buyers added specific gifts and quantities to a cart before enquiring. Spend and order size come from each buyer&apos;s largest cart; product figures cover all of a buyer&apos;s carts.</li>
              <li><strong>Stated needs.</strong> Other figures come from the enquiry forms and from the messages 202 buyers wrote.</li>
              <li><strong>Traffic sources</strong> were recorded from 16 September 2026, covering 339 buyers.</li>
            </ul>
            <p>These are enquiries, not completed orders, so they show what companies looked for rather than what they bought. Prices reflect the MintBox catalogue, which runs from under ₹100 to about ₹5,000 per gift, with a minimum order of 10 gifts. No company is named in this report.</p>
          </section>

          <section id="why-companies-give-gifts">
            <h2>Why companies give corporate gifts</h2>
            <p>Festivals drive most corporate gifting in India, but 45 of 362 buyers (12%) came for other reasons: events, onboarding, client relationships and year-end.</p>
            <div className="mbr-table-wrap">
              <table>
                <thead><tr><th scope="col">Occasion</th><th scope="col" className="num">Buyers</th><th scope="col" className="num">Share</th></tr></thead>
                <tbody>
                  <tr><td>Festive gifting</td><td className="num">317</td><td className="num">88%</td></tr>
                  <tr><td>Events, launches and giveaways</td><td className="num">10</td><td className="num">3%</td></tr>
                  <tr><td><Link href="/industry-solutions/startups">Onboarding and welcome kits</Link></td><td className="num">7</td><td className="num">2%</td></tr>
                  <tr><td>Client gifting outside a festival</td><td className="num">6</td><td className="num">2%</td></tr>
                  <tr><td>Year-end, Christmas and New Year</td><td className="num">5</td><td className="num">1%</td></tr>
                  <tr><td>Weddings</td><td className="num">1</td><td className="num">under 1%</td></tr>
                  <tr><td>Other or not stated</td><td className="num">16</td><td className="num">4%</td></tr>
                </tbody>
              </table>
            </div>
            <p>Four of the five year-end and New Year enquiries arrived between 7 and 23 November, so planning for that season starts as soon as the festive rush ends.</p>
          </section>

          <section id="how-far-ahead">
            <h2>How far ahead companies plan corporate gifting</h2>
            <p>Most companies start looking for gifts only weeks before they need them. In the festive season, the median buyer first got in touch 18 days before the date gifts were needed.</p>
            <ChartFigure chart={CHARTS.leadTime} />
            <p>Only 15 companies (5%) enquired more than six weeks ahead. The busiest single week for new buyers was 26 October to 1 November, with 83. Buying is a working-hours job: 85% of buyers first enquired on a weekday.</p>
          </section>

          <section id="budget-per-gift">
            <h2>Corporate gift budget per employee</h2>
            <p>The typical company shortlisted gifts at ₹900 each, and half of all shortlists fell between ₹520 and ₹1,400 per gift.</p>
            <ChartFigure chart={CHARTS.budget} />
            <p>Only 24 shortlists (12%) averaged ₹2,000 or more per gift. Companies that picked a budget band on the enquiry form instead of building a cart said much the same. Of 103 who answered:</p>
            <div className="mbr-table-wrap">
              <table>
                <thead><tr><th scope="col">Budget per gift</th><th scope="col" className="num">Share of buyers</th></tr></thead>
                <tbody>
                  <tr><td><Link href="/guides/corporate-gifts-under-500">Under ₹500</Link></td><td className="num">17%</td></tr>
                  <tr><td>₹500 to ₹1,500</td><td className="num">57%</td></tr>
                  <tr><td>₹1,500 to ₹3,500</td><td className="num">21%</td></tr>
                  <tr><td>₹3,500 to ₹8,000</td><td className="num">4%</td></tr>
                </tbody>
              </table>
            </div>
            <p>11 buyers asked for a single price per gift that already covered GST, branding, packaging or delivery. For ideas at the most common price points, see our guides to <Link href="/guides/corporate-gifts-under-500">corporate gifts under ₹500</Link> and <Link href="/guides/corporate-gifts-under-1000">corporate gifts under ₹1,000</Link>.</p>
          </section>

          <section id="order-size">
            <h2>How many gifts companies order</h2>
            <p>Most corporate gifting orders are small: the median shortlist held 20 gifts, and 61% held 25 or fewer. Only 16 shortlists (8%) went above 100 gifts. 58 shortlists were for exactly 10 gifts, the MintBox minimum, which suggests many small teams order at whatever floor a vendor sets.</p>
            <p>The team sizes companies reported tell a similar story. Of 111 buyers who answered:</p>
            <div className="mbr-table-wrap">
              <table>
                <thead><tr><th scope="col">Team size</th><th scope="col" className="num">Share of buyers</th></tr></thead>
                <tbody>
                  <tr><td>Under 25</td><td className="num">23%</td></tr>
                  <tr><td>25 to 100</td><td className="num">42%</td></tr>
                  <tr><td>100 to 500</td><td className="num">29%</td></tr>
                  <tr><td>500 or more</td><td className="num">6%</td></tr>
                </tbody>
              </table>
            </div>
            <p>A few enquiries were far larger: five described needs of 1,000 gifts or more.</p>
          </section>

          <section id="popular-gifts">
            <h2>The most popular corporate gifts for employees</h2>
            <p>Practical, everyday items led: bottles, mugs and flasks were the most common choice, ahead of food.</p>
            <ChartFigure chart={CHARTS.popular} />
            <p>84% of buyers chose a curated <Link href="/collections/hampers">hamper, combo or gift set</Link> rather than a single product. The most shortlisted item was a combo of a notebook, a mug and dry fruits, picked by 16 buyers. <Link href="/collections/eco-friendly-gifts">Eco-friendly materials</Link> such as bamboo, jute, husk and seed paper featured in as many shortlists as dry fruits and sweets, and <Link href="/collections/drinkware">drinkware</Link> appeared in more than either.</p>
          </section>

          <section id="what-buyers-ask-for">
            <h2>Branding and other requests</h2>
            <p>Branding is the most common request: two in five companies that wrote a message wanted their logo or name on the box or the items.</p>
            <ChartFigure chart={CHARTS.requests} />
            <p>Branding questions were often specific. Buyers asked which items could carry a logo, how it would be applied, what artwork file was needed, and whether it would add cost or time. Remote and multi-office teams wanted gifts sent straight to employees&apos; homes or to several cities under one order.</p>
          </section>

          <section id="how-buyers-find-vendors">
            <h2>How companies find corporate gifting vendors</h2>
            <p>Nearly half of all buyers now arrive from an AI assistant, more than from all search engines and search ads combined (34%).</p>
            <ChartFigure chart={CHARTS.sources} />
            <p>161 of the 162 AI-referred buyers came from ChatGPT. They shortlisted gifts at a median of ₹875 each, close to the ₹840 median of buyers from Google search, so AI-referred buyers are not a niche, low-budget group. Two caveats apply: Google Ads ran for only part of October, and visits from AI apps can arrive without a source, in which case they are counted as direct.</p>
          </section>

          <section id="planning-checklist">
            <h2>A planning checklist for any gifting occasion</h2>
            <p>This year&apos;s buyers ran into the same issues whatever the occasion: tight deadlines, branding questions and delivery to several cities. MintBox suggests working back from the date the gifts must arrive:</p>
            <ol>
              <li><strong>Eight weeks before:</strong> fix the budget per gift, including GST, branding, packaging and delivery, and the recipient list, including remote staff and clients who need delivery to their own address.</li>
              <li><strong>Six weeks before:</strong> shortlist gifts and ask each vendor how branding works: which items carry the logo, the method, the artwork format and the extra lead time.</li>
              <li><strong>Four to five weeks before:</strong> approve a sample or mock-up and send address lists for every city.</li>
              <li><strong>Three weeks before:</strong> confirm the order. 56% of this year&apos;s festive buyers only started looking at this point, which leaves little time for branding, samples and dispatch to several cities.</li>
              <li><strong>Once a year:</strong> plan recurring occasions, such as onboarding kits, events, client gifting and year-end gifts, as one annual calendar rather than a series of rushes.</li>
            </ol>
            <div className="mbr-callout">
              More context on what is changing in gifting this year is in our guide to <Link href="/guides/corporate-gifting-trends-2026">corporate gifting trends for 2026</Link>. Teams in Bengaluru can also see our <Link href="/bangalore-corporate-gifting">Bangalore corporate gifting</Link> page.
            </div>
          </section>

          <section id="faq" className="mbr-faq">
            <FAQSection items={FAQ_ITEMS} title="Frequently asked questions" emitSchema={false} />
          </section>

          <section id="cite">
            <h2>How to cite this report</h2>
            <div className="mbr-cite">
              <p>You are free to quote the figures and use the charts in this report with credit and a link:</p>
              <p><strong>Source:</strong> MintBox, <a href={URL}>Corporate Gifting in India 2026 Report</a>, December 2026.</p>
            </div>
            <p>Journalists and researchers can request the full methodology or a comment from our founder at <a href="mailto:hello@themintbox.in">hello@themintbox.in</a>.</p>
          </section>

          <aside className="mbr-author" aria-label="About the author">
            <Image src="/ashok-kumar-n.jpg" alt="" width={64} height={64} className="mbr-avatar mbr-avatar--lg" />
            <div>
              <p><strong>Ashok Kumar N</strong>, Founder and Director, MintBox</p>
              <p className="mbr-muted">Ashok served in the Indian Air Force and was later an AVP at Updater Services before founding MintBox in Bengaluru in 2025. MintBox curates branded gift hampers for companies across India.</p>
            </div>
          </aside>

          <section className="mbr-cta">
            <h2>Planning your next corporate gift?</h2>
            <p>Minimum order 10 gifts, logo branding, free delivery within Bangalore and dispatch across India.</p>
            <Link className="mbr-btn" href="/catalog">Browse the catalogue</Link>
            <Link className="mbr-btn mbr-btn--alt" href="/contact">Get a quote</Link>
          </section>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  )
}
