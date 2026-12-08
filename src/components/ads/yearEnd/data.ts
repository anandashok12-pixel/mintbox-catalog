// Content and settings for the year-end Google Ads landing pages
// (/lp/new-year, /lp/christmas, /lp/corporate-gifts). Plain module, so both
// the server page and the client component can read it.

export type PageKey = 'new-year' | 'christmas' | 'corporate-gifts'
export type Season = 'newyear' | 'christmas' | null

/** A catalogue product, slimmed to what the page needs. */
export interface Gift {
  id: number
  name: string
  price: number
  kind: 'hamper' | 'set'
  /** 600px card thumbnail, or null when the product has no photo. */
  img: string | null
  /** Full-size original, used if the thumbnail is missing. */
  imgFull: string | null
  description: string
  features: string[]
}

export interface PageConfig {
  key: PageKey
  season: Season
  title: string
  description: string
  headline: string
  /** Lower-case form for the catalogue heading, e.g. "New Year". Empty on the generic page. */
  seasonName: string
  /** Text under the company name on the hero sleeve. */
  sleeveLabel: string
  closingDefault: string
  /** Lead occasion value (Leads collection select) when the visitor picks none. */
  occasion: 'year_end' | 'other'
}

export const PAGES: Record<PageKey, PageConfig> = {
  'new-year': {
    key: 'new-year',
    season: 'newyear',
    title: 'New Year corporate gifts with your logo | MintBox',
    description:
      'New Year hampers from ₹280 and executive sets from ₹350, branded with your logo. Minimum 10 gifts. Quote within 24 hours. Order by 29 Dec.',
    headline: 'New Year gifts, boxed with your company’s name',
    seasonName: 'New Year',
    sleeveLabel: 'New Year 2027',
    closingDefault: 'Start 2027 with a gift they remember',
    occasion: 'year_end',
  },
  christmas: {
    key: 'christmas',
    season: 'christmas',
    title: 'Christmas corporate gifts with your logo | MintBox',
    description:
      'Christmas hampers from ₹280 and executive sets from ₹350, branded with your logo. Minimum 10 gifts. Quote within 24 hours. Order by 23 Dec.',
    headline: 'Christmas gifts, boxed with your company’s name',
    seasonName: 'Christmas',
    sleeveLabel: 'Christmas 2026',
    closingDefault: 'Make this Christmas the one they remember',
    occasion: 'year_end',
  },
  'corporate-gifts': {
    key: 'corporate-gifts',
    season: null,
    title: 'Corporate gift hampers and executive sets with your logo | MintBox',
    description:
      'Hampers from ₹280 and executive sets from ₹350, branded with your logo. Minimum 10 gifts. We reply within 1 hour on business days.',
    headline: 'Corporate gifts, boxed with your company’s name',
    seasonName: '',
    sleeveLabel: 'Curated by MintBox',
    closingDefault: 'Gifts your people remember, with your name on the box',
    occasion: 'other',
  },
}

export const PAGE_KEYS = Object.keys(PAGES) as PageKey[]

/** Order-by deadlines, end of day in India. Confirmed by MintBox on 2026-12-08. */
export const DEADLINES = {
  christmas: '2026-12-23T23:59:59+05:30',
  newyear: '2026-12-29T23:59:59+05:30',
} as const

export const THANKS_PATH = '/lp/thanks'
export const PHONE_DISPLAY = '+91 98865 37631'
export const PHONE_HREF = 'tel:+919886537631'
export const EMAIL = 'hello@themintbox.in'
export const WHATSAPP_NUMBER = '919886537631'
export const GSTIN = '29ADHPN7960Q1ZH'
export const MAPS_URL = 'https://maps.google.com/?cid=14600695831790936112'
export const MOQ = 10

export interface Band {
  key: string
  label: string
  min: number
  max: number
  /** Midpoint, used only for the conversion value sent to Google Ads. */
  mid: number
}

export const BANDS: Band[] = [
  { key: 'any', label: 'Any budget', min: 0, max: Infinity, mid: 1000 },
  { key: 'u500', label: 'Under ₹500', min: 0, max: 500, mid: 400 },
  { key: '500', label: '₹500 to 1,000', min: 500, max: 1000, mid: 750 },
  { key: '1000', label: '₹1,000 to 2,000', min: 1000, max: 2000, mid: 1500 },
  { key: '2000', label: '₹2,000 to 3,500', min: 2000, max: 3500, mid: 2750 },
  { key: '3500', label: '₹3,500+', min: 3500, max: Infinity, mid: 4500 },
]

export const COUNTS = [
  { key: '10-25', label: '10 to 25', low: 10, mid: 18 },
  { key: '26-50', label: '26 to 50', low: 26, mid: 38 },
  { key: '51-100', label: '51 to 100', low: 51, mid: 75 },
  { key: '101-250', label: '101 to 250', low: 101, mid: 175 },
  { key: '250+', label: '250+', low: 250, mid: 350 },
]

/** Generic page only: what the gifts are for, mapped to the Leads collection's occasion values. */
export const OCCASIONS: Array<{ label: string; value: string }> = [
  { label: 'New Year', value: 'year_end' },
  { label: 'Festival', value: 'festival' },
  { label: 'Onboarding', value: 'welcome_kit' },
  { label: 'Appreciation', value: 'other' },
  { label: 'Client gifts', value: 'client_gifting' },
  { label: 'Annual plan', value: 'other' },
]

export const OCCASION_TILES: Array<{ label: string; when: string; occasion: string }> = [
  { label: 'New Year', when: 'January', occasion: 'New Year' },
  { label: 'Pongal and Sankranti', when: 'January', occasion: 'Festival' },
  { label: 'Women’s Day', when: 'March', occasion: 'Appreciation' },
  { label: 'Holi', when: 'March', occasion: 'Festival' },
  { label: 'Onboarding kits', when: 'All year', occasion: 'Onboarding' },
  { label: 'Work anniversaries', when: 'All year', occasion: 'Appreciation' },
  { label: 'Client thank-yous', when: 'All year', occasion: 'Client gifts' },
  { label: 'Founders’ day', when: 'Your date', occasion: 'Appreciation' },
  { label: 'Diwali', when: 'October or November', occasion: 'Festival' },
  { label: 'Year-end', when: 'December', occasion: 'Client gifts' },
]

export const MONTHS: Array<[string, string]> = [
  ['Jan', 'New Year'],
  ['Feb', ''],
  ['Mar', 'Women’s Day'],
  ['Apr', 'New joiners'],
  ['May', ''],
  ['Jun', 'Mid-year reviews'],
  ['Jul', ''],
  ['Aug', 'Founders’ day'],
  ['Sep', ''],
  ['Oct', 'Diwali'],
  ['Nov', 'Client thank-yous'],
  ['Dec', 'Year-end'],
]

export const STEPS: Array<[string, string]> = [
  ['Tell us count, budget and date', 'Two minutes on the form or one WhatsApp message.'],
  ['Get options within 24 hours', 'Curated gifts and a clear quote. We reply within 1 hour on business days.'],
  ['Approve your mockup', 'Digital mockup within 48 hours. Pay 50% and sign off your logo.'],
  ['We pack and dispatch', 'Bangalore and pan-India. Balance 50% before dispatch.'],
]

/** Short excerpts of real Google reviews of MintBox. */
export const REVIEWS: Array<[string, string]> = [
  ['I had reached out to Ashok on a short notice for pan India delivery of gift hampers and he made sure it was done on time.', 'Arushi C.'],
  ['This was our third order from Mintbox and everytime they impressed us!', 'Rima C.'],
  ['We purchased tech kits from MintBox for our employees as corporate gifting, and the experience was excellent.', 'Siddhi V.'],
  ['The custom card was a really nice touch. Big thanks to Mr. Ashok for replying so fast and helping us out.', 'Arpit M.'],
]

export function faqsFor(season: Season): Array<[string, string]> {
  return [
    ['What is the minimum order?', `${MOQ} gifts.`],
    ['How soon will I get a quote?', 'We reply within 1 hour on business days, and send a quote within 24 hours.'],
    ...(season
      ? ([['What is the last date to order?', '23 Dec for Christmas, 29 Dec for New Year.']] as Array<[string, string]>)
      : []),
    ['How long do branded orders take?', 'We send a digital mockup within 48 hours and confirm production and delivery dates in your quote.'],
    ['What are the payment terms?', '50% advance to confirm, 50% before dispatch.'],
    ['Do you provide a GST invoice?', `Yes. Our GSTIN is ${GSTIN}.`],
    ['Can we see a sample first?', 'Yes. Larger orders get a free sample. For smaller orders, the sample is charged and the amount is taken off your final order. We can also show the hamper on a video call or send detailed photos.'],
    ['Can you deliver to employees’ homes across India?', 'Yes. Share an address list as Excel or CSV.'],
    ['Can you put our logo on the hamper?', 'Yes, with a free mockup before production.'],
    ['Can we build a custom hamper for our budget?', 'Yes.'],
    ['What if a gift arrives damaged?', 'We replace it free of charge.'],
  ]
}

export const inr = (v: number) => '₹' + v.toLocaleString('en-IN')

export function whatsappHref(message?: string): string {
  const text = message ?? 'Hi MintBox, I would like a quote for corporate gifts.'
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}
