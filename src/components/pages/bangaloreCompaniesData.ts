// Content for /guides/corporate-gifting-companies-bangalore.
// Vendor facts are what each company states publicly (checked December 2026).

export const PAGE_PATH = '/guides/corporate-gifting-companies-bangalore'
export const PUBLISHED = '2026-12-06'

export const HEADLINE = 'Top 10 Corporate Gifting Companies in Bangalore for New Year 2027'
export const DESCRIPTION =
  'Compare 10 corporate gifting companies in Bangalore for New Year 2027: what each does best, minimum orders, order dates and a free gift budget calculator.'

export type NeedKey = 'premium' | 'festive' | 'eco' | 'merch' | 'kits' | 'small' | 'india'

export const NEEDS: { key: NeedKey; label: string }[] = [
  { key: 'premium', label: 'Premium hampers' },
  { key: 'festive', label: 'New Year and festive' },
  { key: 'eco', label: 'Eco-friendly' },
  { key: 'merch', label: 'Branded merchandise' },
  { key: 'kits', label: 'Onboarding kits' },
  { key: 'small', label: 'Small orders' },
  { key: 'india', label: 'Pan-India delivery' },
]

export interface Vendor {
  id: string
  rank: number
  name: string
  where: string
  needs: NeedKey[]
  paras: string[]
  site?: { label: string; href: string }
  art: { label: string; svg: string }
  mintbox?: boolean
}

const ART_BG = '<rect width="240" height="160" rx="14" fill="#efe7d4"/><ellipse cx="120" cy="140" rx="80" ry="8" fill="#000" opacity=".12"/>'
const art = (inner: string) => `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ART_BG}${inner}</svg>`

export const VENDORS: Vendor[] = [
  {
    id: 'boxup', rank: 1, name: 'BoxUp Luxury Gifting',
    where: 'Yelachenahalli, Kanakapura Road · Founded 2017 · Best for: luxury hampers and multi-city orders',
    needs: ['premium', 'festive', 'kits', 'india'],
    paras: [
      'BoxUp curates luxury hampers, personalised gifts and branded merchandise, and is one of the larger gifting names headquartered in Bangalore. Founded by Kushal Aralihalli and Kruthi Kushal, it says it offers 5,000+ gifting options, same-day delivery in select cities and international shipping.',
      'Clients it names include Flipkart and CloudSEK. A good fit when one New Year order has to land in many cities at once.',
    ],
    site: { label: 'boxupgifting.com', href: 'https://www.boxupgifting.com/' },
    art: {
      label: 'Illustration of a luxury black gift box with a gold ribbon and city map pins',
      svg: art('<rect x="62" y="70" width="116" height="68" rx="4" fill="#22322c"/><rect x="56" y="58" width="128" height="18" rx="3" fill="#33433c"/><rect x="113" y="58" width="14" height="80" fill="#B8972E"/><path d="M120 57c-18-22-40-10-22 0 8 4 16 2 22 0zM120 57c18-22 40-10 22 0-8 4-16 2-22 0z" fill="#e3c768"/><g fill="#1B4D3E"><path d="M30 46a10 10 0 1 1 20 0c0 8-10 18-10 18s-10-10-10-18z"/><path d="M192 30a8 8 0 1 1 16 0c0 6-8 14-8 14s-8-8-8-14z"/><path d="M200 96a7 7 0 1 1 14 0c0 5-7 12-7 12s-7-7-7-12z"/></g><g fill="#fff"><circle cx="40" cy="46" r="3.5"/><circle cx="200" cy="30" r="3"/><circle cx="207" cy="96" r="2.5"/></g>'),
    },
  },
  {
    id: 'the-giving-tree', rank: 2, name: 'The Giving Tree',
    where: 'Domlur 2nd Stage · Founded 2002 · Best for: eco-conscious gifts and onboarding kits',
    needs: ['eco', 'kits', 'festive'],
    paras: [
      'Started in 2002 by Mala Sathyanarayanan and Leena Munot, The Giving Tree is one of the oldest corporate gift houses in the city. It builds gifts from handmade paper, cotton, jute, bamboo and recycled materials, and does festival hampers, conference kits and onboarding kits with design and packaging in-house.',
      'It won the Best Business Plan award at ISB in 2010 under the Goldman Sachs 10,000 Women programme, and says it has worked with 800+ corporate clients. The pick if your company has sustainability targets the gift has to respect.',
    ],
    art: {
      label: 'Illustration of a handmade paper notebook tied with jute twine beside a small potted sapling',
      svg: art('<rect x="58" y="52" width="88" height="86" rx="4" fill="#c9a27a"/><rect x="58" y="52" width="10" height="86" fill="#b48a60"/><path d="M58 92h88" stroke="#8a6a46" stroke-width="3"/><path d="M98 86c-8-8 2-12 4-4 2-8 12-4 4 4" stroke="#8a6a46" stroke-width="3" fill="none"/><path d="M162 112h40l-6 28h-28z" fill="#a3683f"/><path d="M182 112V78" stroke="#2f7a62" stroke-width="4"/><path d="M182 92c-18-2-22-16-20-22 12 0 20 8 20 22zM182 84c16-2 20-16 18-22-12 0-18 8-18 22z" fill="#2f7a62"/>'),
    },
  },
  {
    id: 'mintbox', rank: 3, name: 'MintBox', mintbox: true,
    where: 'Ashok Nagar, central Bangalore · Founded 2025 · Best for: curated hampers for teams of 10 to 1,000',
    needs: ['premium', 'festive', 'eco', 'small', 'india'],
    paras: [
      'MintBox is a premium corporate gifting brand that curates hampers from Indian D2C brands across dry fruits, sweets, artisanal food, home decor, eco-friendly products and tech gadgets. Orders start at 10 gifts and gifts start at ₹400, so a 15-person startup gets the same packaging and branding as a 900-person company. Logo branding is available, delivery within Bangalore is free, and it dispatches pan-India to other offices and straight to employee homes.',
      'Founded by Ashok Kumar N, who spent twenty years in the Indian Air Force and later rose to AVP Operations at Updater Services (UDS). There is a dedicated New Year range alongside the Diwali and client appreciation collections. Call or WhatsApp +91 98865 37631.',
    ],
    art: {
      label: 'Illustration of a forest green MintBox hamper with jars of dry fruits and a gold bow',
      svg: art('<path d="M48 82h144l-12 56H60z" fill="#1B4D3E"/><rect x="44" y="74" width="152" height="14" rx="4" fill="#2f7a62"/><rect x="72" y="44" width="30" height="38" rx="5" fill="#F5F0E6"/><rect x="70" y="40" width="34" height="8" rx="2" fill="#B8972E"/><g fill="#a3683f"><circle cx="80" cy="64" r="4"/><circle cx="90" cy="70" r="4"/><circle cx="86" cy="58" r="3.5"/></g><rect x="108" y="36" width="26" height="46" rx="4" fill="#fffaf0"/><rect x="108" y="50" width="26" height="12" fill="#B8972E"/><rect x="140" y="52" width="30" height="30" rx="5" fill="#F5F0E6"/><rect x="138" y="48" width="34" height="7" rx="2" fill="#B8972E"/><g fill="#d9b86a"><circle cx="150" cy="68" r="4"/><circle cx="160" cy="72" r="4"/></g><path d="M120 92c-16-16-34-6-18 2 6 3 12 1 18-2zM120 92c16-16 34-6 18 2-6 3-12 1-18-2z" fill="#e3c768"/><circle cx="120" cy="92" r="5" fill="#B8972E"/>'),
    },
  },
  {
    id: 'tapwell', rank: 4, name: 'TapWell',
    where: 'Varthur · Founded 2015 · Best for: a large branded merchandise catalogue',
    needs: ['merch', 'kits', 'india'],
    paras: [
      'TapWell, founded by Ashima Kothari and Rases Changoiwala, runs a big catalogue: it says 4,300+ customisable products from 120+ brand partners, with pan-India delivery in 5 to 7 days. Most of its work is branded merchandise and employee kits.',
      'Names Mahindra and Urban Company among its clients. Also has a Mumbai office.',
    ],
    site: { label: 'tapwell.in', href: 'https://tapwell.in/' },
    art: {
      label: 'Illustration of a branded merchandise catalogue grid with a bottle, mug, backpack and notebook',
      svg: art('<g fill="#fff"><rect x="30" y="22" width="84" height="56" rx="8"/><rect x="126" y="22" width="84" height="56" rx="8"/><rect x="30" y="86" width="84" height="56" rx="8"/><rect x="126" y="86" width="84" height="56" rx="8"/></g><rect x="64" y="30" width="16" height="42" rx="6" fill="#1B4D3E"/><rect x="66" y="26" width="12" height="6" rx="2" fill="#B8972E"/><rect x="152" y="38" width="28" height="30" rx="4" fill="#2f7a62"/><path d="M180 46h6a6 6 0 0 1 0 12h-6" stroke="#2f7a62" stroke-width="4" fill="none"/><rect x="56" y="96" width="32" height="40" rx="8" fill="#1B4D3E"/><rect x="62" y="108" width="20" height="12" rx="3" fill="#B8972E"/><rect x="152" y="96" width="32" height="40" rx="3" fill="#c9a27a"/><path d="M160 106h16M160 114h16M160 122h10" stroke="#fff" stroke-width="2.5"/>'),
    },
  },
  {
    id: 'regalos', rank: 5, name: 'Regalos',
    where: 'Prestige Centre Point, Edward Road · Founded 2014 · Best for: tech accessories and eco picks',
    needs: ['eco', 'merch'],
    paras: [
      'Regalos, founded by Nanda Kumar R, mixes eco-friendly products, tech accessories and custom hampers, with recyclable packaging and doorstep delivery for bulk orders. It says it has 100+ gifting concepts and 1,000+ clients.',
      'Its central location off Cunningham Road helps if you want to see samples in person.',
    ],
    art: {
      label: 'Illustration of wireless headphones and a power bank next to a green leaf and recyclable box',
      svg: art('<path d="M66 92a34 34 0 0 1 68 0" stroke="#22322c" stroke-width="8" fill="none"/><rect x="56" y="88" width="20" height="34" rx="8" fill="#1B4D3E"/><rect x="124" y="88" width="20" height="34" rx="8" fill="#1B4D3E"/><rect x="150" y="70" width="34" height="58" rx="8" fill="#22322c"/><rect x="158" y="80" width="18" height="4" rx="2" fill="#e3c768"/><path d="M200 60c-22 0-30 18-26 32 18 0 28-12 26-32z" fill="#2f7a62"/><path d="M178 90l16-20" stroke="#fff" stroke-width="2"/><rect x="40" y="126" width="160" height="12" rx="3" fill="#c9a27a"/>'),
    },
  },
  {
    id: 'thandava', rank: 6, name: 'Thandava Gifts',
    where: 'Adugodi · Founded 2018 · Best for: merchandise it makes itself',
    needs: ['merch'],
    paras: [
      'Thandava designs and manufactures much of its range itself across 25+ categories, including bags, drinkware, gadgets and eco-friendly items. Making in-house gives it more control over finish and timelines on custom pieces.',
      'Also operates in Hyderabad. Says it has 500+ clients and 1M+ gifts delivered.',
    ],
    art: {
      label: 'Illustration of a branded tote bag and steel bottle with a gear showing in-house manufacturing',
      svg: art('<g transform="translate(176 46)"><circle r="20" fill="#B8972E"/><g fill="#B8972E"><rect x="-5" y="-28" width="10" height="12"/><rect x="-5" y="16" width="10" height="12"/><rect x="-28" y="-5" width="12" height="10"/><rect x="16" y="-5" width="12" height="10"/></g><circle r="8" fill="#efe7d4"/></g><path d="M50 70h76l-6 68H56z" fill="#F5F0E6" stroke="#c9a27a" stroke-width="2"/><path d="M70 70c0-22 36-22 36 0" stroke="#1B4D3E" stroke-width="5" fill="none"/><rect x="74" y="94" width="28" height="22" rx="3" fill="#1B4D3E"/><rect x="146" y="78" width="22" height="60" rx="8" fill="#9aa6a0"/><rect x="146" y="92" width="22" height="14" fill="#1B4D3E"/><rect x="149" y="70" width="16" height="10" rx="3" fill="#22322c"/>'),
    },
  },
  {
    id: 'yoode', rank: 7, name: 'Yoode',
    where: 'Koramangala 5th Block · Founded around 2019 to 2020 · Best for: custom printed apparel in small quantities',
    needs: ['merch', 'small', 'kits'],
    paras: [
      'Yoode is print-first: DTG printing, UV printing and Coloreel embroidery on T-shirts, hoodies, bags and drinkware. It is one of the few merchandise suppliers here that advertises low or no minimum orders on printed items.',
      'Founded by Seby Paul and Jacob Ethan. Also works out of Trivandrum. Useful for New Year team tees or small-batch hoodies.',
    ],
    art: {
      label: 'Illustration of a custom printed T-shirt with an embroidered logo and a print roller',
      svg: art('<path d="M84 34l-30 16 12 26 12-6v66h84V70l12 6 12-26-30-16c-6 10-16 14-36 14s-30-4-36-14z" fill="#1B4D3E"/><circle cx="120" cy="92" r="16" fill="#e3c768"/><path d="M112 92l6 6 10-12" stroke="#1B4D3E" stroke-width="4" fill="none"/><rect x="180" y="104" width="40" height="14" rx="7" fill="#B8972E"/><path d="M200 118v18" stroke="#22322c" stroke-width="5"/>'),
    },
  },
  {
    id: 'the-gift-lounge', rank: 8, name: 'The Gift Lounge',
    where: 'Jayanagar 9th Block · Best for: full-service gifting campaigns',
    needs: ['festive', 'kits'],
    paras: [
      'Run by Manoj PK, The Gift Lounge handles the whole job: design, sourcing, branding, packaging and delivery. It says it has run 5,000+ campaigns for 500+ companies.',
      'Won an MSME Business Excellence Award in 2022. Useful if you want one vendor to own the brief end to end.',
    ],
    art: {
      label: 'Illustration of a stack of branded gift boxes beside a campaign checklist clipboard',
      svg: art('<rect x="40" y="96" width="70" height="42" rx="3" fill="#1B4D3E"/><rect x="48" y="62" width="54" height="36" rx="3" fill="#2f7a62"/><rect x="56" y="36" width="38" height="28" rx="3" fill="#B8972E"/><g stroke="#e3c768" stroke-width="5"><path d="M75 96v42M75 62v36"/></g><rect x="136" y="34" width="70" height="104" rx="6" fill="#fff"/><rect x="156" y="28" width="30" height="12" rx="4" fill="#22322c"/><g stroke="#1B4D3E" stroke-width="4" fill="none"><path d="M146 62l5 5 9-10M146 88l5 5 9-10M146 114l5 5 9-10"/></g><g stroke="#c8c0ae" stroke-width="4"><path d="M168 62h28M168 88h28M168 114h22"/></g>'),
    },
  },
  {
    id: 'novel-gifting', rank: 9, name: 'Novel Gifting',
    where: 'Mangammanpalya, near HSR Layout · Founded 2017 · Best for: apparel and laptop bags for IT teams',
    needs: ['merch', 'kits'],
    paras: [
      'Founded by Manish Kumar Agarwal and Nikhil Agarwal, Novel Gifting does T-shirts made in Tirupur, laptop bags made in Bengaluru, trophies and tech gifts. Most of its 500+ clients are IT companies.',
      'Good for welcome kits where the bag and T-shirt are the core of the kit.',
    ],
    art: {
      label: 'Illustration of a laptop bag and a folded cotton T-shirt for employee welcome kits',
      svg: art('<rect x="40" y="58" width="104" height="78" rx="10" fill="#22322c"/><path d="M74 58v-10a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v10" stroke="#22322c" stroke-width="6" fill="none"/><rect x="40" y="84" width="104" height="8" fill="#3c4c45"/><rect x="82" y="96" width="20" height="14" rx="3" fill="#B8972E"/><rect x="152" y="84" width="58" height="52" rx="6" fill="#2f7a62"/><path d="M168 84c4 8 22 8 26 0" stroke="#F5F0E6" stroke-width="3" fill="none"/><rect x="152" y="118" width="58" height="6" fill="#1B4D3E"/>'),
    },
  },
  {
    id: 'thomas', rank: 10, name: 'Thomas Corporate Gifts',
    where: 'HSR Layout, Sector 6 · Best for: a wide range including sustainable gifts',
    needs: ['eco', 'india'],
    paras: [
      'Thomas Corporate Gifts lists 500+ gift types, including corporate essentials, eco-friendly options, festive hampers and custom packaging, with pan-India delivery and support from brief to dispatch.',
      'Says it serves 200+ corporate clients. Worth a quote when you want many options to choose from.',
    ],
    art: {
      label: 'Illustration of many small personalised gifts including a mug, pen, plant pot and wrapped box',
      svg: art('<rect x="36" y="80" width="40" height="56" rx="4" fill="#1B4D3E"/><rect x="36" y="80" width="40" height="10" fill="#2f7a62"/><rect x="52" y="80" width="8" height="56" fill="#B8972E"/><rect x="88" y="94" width="34" height="42" rx="4" fill="#F5F0E6" stroke="#c9a27a" stroke-width="2"/><path d="M122 104h6a6 6 0 0 1 0 12h-6" stroke="#c9a27a" stroke-width="3" fill="none"/><path d="M140 112h36l-4 26h-28z" fill="#a3683f"/><path d="M158 112c-14-2-16-16-14-22 10 0 14 10 14 22zM158 106c12-2 16-14 14-20-10 0-14 8-14 20z" fill="#2f7a62"/><rect x="186" y="66" width="8" height="70" rx="3" fill="#22322c" transform="rotate(14 190 100)"/><rect x="186" y="62" width="8" height="12" fill="#B8972E" transform="rotate(14 190 100)"/>'),
    },
  },
]

export const NEED_LABEL: Record<NeedKey, string> = Object.fromEntries(NEEDS.map(n => [n.key, n.label])) as Record<NeedKey, string>

export const QUICK_LIST: { id: string; name: string; blurb: string }[] = [
  { id: 'boxup', name: 'BoxUp Luxury Gifting', blurb: 'luxury hampers, multi-city' },
  { id: 'the-giving-tree', name: 'The Giving Tree', blurb: 'eco and handmade gifts' },
  { id: 'mintbox', name: 'MintBox', blurb: 'curated hampers from 10 gifts' },
  { id: 'tapwell', name: 'TapWell', blurb: 'large branded catalogue' },
  { id: 'regalos', name: 'Regalos', blurb: 'tech and eco picks' },
  { id: 'thandava', name: 'Thandava Gifts', blurb: 'in-house manufacturing' },
  { id: 'yoode', name: 'Yoode', blurb: 'printed apparel, low minimums' },
  { id: 'the-gift-lounge', name: 'The Gift Lounge', blurb: 'full-service campaigns' },
  { id: 'novel-gifting', name: 'Novel Gifting', blurb: 'bags and T-shirts for IT' },
  { id: 'thomas', name: 'Thomas Corporate Gifts', blurb: 'wide gift range' },
]

export const ORDER_DATES = [
  { iso: '2026-12-12', label: '12 Dec', text: 'Final products and logo artwork approved for branded gifts' },
  { iso: '2026-12-15', label: '15 Dec', text: 'Clean address list in for pan-India home delivery' },
  { iso: '2026-12-19', label: '19 Dec', text: 'Last safe date to confirm Bangalore-only office delivery' },
  { iso: '2026-12-29', label: '29 to 31 Dec', text: 'Gifts on desks or at doorsteps before the new year' },
]

export const USE_CASES = [
  { title: 'Curated hampers', text: 'New Year, festive, client and leadership gifts where the products and the box do the talking. Look at #1, #2, #3 and #8.' },
  { title: 'Branded merchandise', text: 'Apparel, bottles, bags and tech with your logo on it, usually at volume. Look at #4, #5, #6, #7 and #9.' },
  { title: 'Onboarding kits', text: 'A repeat programme that ships every month as people join. Look at #2, #4, #7 and #9, and ask about storage.' },
]

export const ALSO = [
  { name: 'Corporate Gift Club', text: 'Hoodi, Whitefield side. Welcome kits, festive hampers and quick-turnaround branded orders. Google rating 4.9 from 57 reviews.' },
  { name: 'Empire Gifts & Diaries', text: 'Diaries and desk stationery, which makes it a natural call for customised 2027 New Year diaries. Google rating 5.0 from 242 reviews.' },
  { name: 'OffiNeeds', text: 'Bommanahalli. Office supplies company with a large corporate gifting and welcome kit catalogue, operating since 2005.' },
  { name: 'Printo', text: 'Print and branded gift stores across Bangalore, useful when you need small branded runs quickly.' },
]

/** year: sort key; 9999 sorts "not stated" last. */
export const COMPARE = [
  { rank: 1, id: 'boxup', name: 'BoxUp Luxury Gifting', area: 'Kanakapura Road', founded: '2017', year: 2017, strong: 'Luxury hampers, multi-city', note: 'International shipping' },
  { rank: 2, id: 'the-giving-tree', name: 'The Giving Tree', area: 'Domlur', founded: '2002', year: 2002, strong: 'Eco gifts, onboarding kits', note: 'Handmade, low-plastic materials' },
  { rank: 3, id: 'mintbox', name: 'MintBox', area: 'Ashok Nagar', founded: '2025', year: 2025, strong: 'Curated hampers, New Year range', note: 'From 10 gifts and ₹400, free Bangalore delivery' },
  { rank: 4, id: 'tapwell', name: 'TapWell', area: 'Varthur', founded: '2015', year: 2015, strong: 'Branded merchandise catalogue', note: '5 to 7 day pan-India delivery' },
  { rank: 5, id: 'regalos', name: 'Regalos', area: 'Edward Road', founded: '2014', year: 2014, strong: 'Tech and eco picks', note: 'Recyclable packaging' },
  { rank: 6, id: 'thandava', name: 'Thandava Gifts', area: 'Adugodi', founded: '2018', year: 2018, strong: 'In-house manufactured merchandise', note: 'Also in Hyderabad' },
  { rank: 7, id: 'yoode', name: 'Yoode', area: 'Koramangala', founded: '2019 to 2020', year: 2019, strong: 'Printed apparel', note: 'Low or no minimums on print' },
  { rank: 8, id: 'the-gift-lounge', name: 'The Gift Lounge', area: 'Jayanagar', founded: 'Not confirmed', year: 9999, strong: 'Full-service campaigns', note: 'MSME award, 2022' },
  { rank: 9, id: 'novel-gifting', name: 'Novel Gifting', area: 'Mangammanpalya', founded: '2017', year: 2017, strong: 'Bags and T-shirts for IT', note: 'Bags made in Bengaluru' },
  { rank: 10, id: 'thomas', name: 'Thomas Corporate Gifts', area: 'HSR Layout', founded: 'Not stated', year: 9999, strong: 'Wide gift range', note: '500+ gift types' },
]

export const IDEAS = [
  { band: '₹500 to ₹1,000', items: ['Customised New Year diary or 2027 desk calendar with a premium snack', 'Insulated steel bottle with a laser-engraved logo', 'Tea or coffee sampler with a handwritten note'] },
  { band: '₹1,000 to ₹2,000', items: ['Dry fruit or gourmet hamper with a planner', 'Wellness kit: herbal tea, diffuser, eye mask', 'Desk set with an organiser and notebook'] },
  { band: '₹2,000 and above', items: ['Gourmet hamper with a tech accessory', 'Home decor piece from an Indian D2C brand', 'New Year gifts for corporate clients and leadership, with a personalised card'] },
]

export const CHECKLIST = [
  { q: 'Can you send a physical sample before we confirm?', why: 'Photos hide cheap packaging. A sample does not.' },
  { q: 'What is your minimum order, per design and per hamper type?', why: 'Some vendors quote low and then need 100 units per variant.' },
  { q: 'Is branding included in the per-unit price?', why: 'Ask about setup or plate charges for printing.' },
  { q: 'What is your New Year order cutoff for delivery before 1 January?', why: 'Get it in writing. Christmas week slows couriers down.' },
  { q: 'Who handles wrong addresses and failed deliveries?', why: 'Matters most for home delivery to employees.' },
  { q: 'Will we get a tracking report per recipient?', why: 'Saves your team from chasing 200 messages.' },
  { q: 'What happens if an item goes out of stock?', why: 'Agree on substitutes of equal value in advance.' },
  { q: 'Do you issue a GST invoice with our GSTIN?', why: "Needed for your finance team's records." },
  { q: 'What are the payment terms?', why: 'Advance percentage, balance timing, and whether a PO works.' },
  { q: 'Can you store kits and ship them monthly?', why: 'Useful for onboarding programmes that run all year.' },
]

export const FAQ_ITEMS = [
  { q: 'Which are the best corporate gifting companies in Bangalore?', a: 'For 2026 and New Year 2027, our top 10 are BoxUp Luxury Gifting, The Giving Tree, MintBox, TapWell, Regalos, Thandava Gifts, Yoode, The Gift Lounge, Novel Gifting and Thomas Corporate Gifts. Pick hamper curators such as BoxUp, The Giving Tree or MintBox for festive and client gifts, and merchandise suppliers such as TapWell, Yoode or Novel Gifting for branded apparel and kits.' },
  { q: 'When should we order New Year corporate gifts in Bangalore?', a: 'Confirm branded New Year orders by mid December. For delivery before 1 January, finalise products and artwork by about 12 December, and the address list for pan-India home delivery by about 15 December, because courier networks slow down in Christmas week.' },
  { q: 'What are good New Year corporate gifts for employees?', a: 'Gifts people use in the new year work best: a 2027 planner or desk set, a gourmet or dry fruit hamper, a wellness kit, or a useful tech accessory. Between ₹500 and ₹1,000 a planner with a premium snack works well; above ₹2,000 a gourmet hamper with a tech or home item feels more substantial.' },
  { q: 'How much should a company budget per corporate gift in Bangalore?', a: 'Most employee gifts in Bangalore fall between ₹500 and ₹2,500 per person. Client and leadership gifts usually go higher. Send every vendor the same brief, and check whether branding, packaging and delivery are inside the quote.' },
  { q: 'Which corporate gifting companies in Bangalore take small orders?', a: 'MintBox takes hamper orders from 10 gifts, and Yoode advertises low or no minimums on custom printed merchandise. Many merchandise suppliers need 50 to 100 units per design because of print setup costs.' },
  { q: 'How long does a customised corporate gift order take?', a: 'Plan for one to three weeks from final approval. Ready hampers with a printed sleeve can ship in a few days. Logo printing on products, custom boxes and home delivery across cities take longer, and festive weeks add a few days on top.' },
  { q: 'Can we get corporate gifts urgently in Bangalore?', a: 'Yes, if you keep it simple. Choose ready stock, put your logo on the sleeve or a card instead of on each product, and deliver to one office. Ask the vendor for a same-week option before you finalise the products, because that limits what they can offer.' },
  { q: 'Who handles corporate gifting in a company?', a: 'Usually HR handles employee gifts, admin or facilities handles the logistics, and sales or leadership handles client gifts. Most problems come from these teams briefing vendors separately, so agree on one owner, one budget per person and one address list before you ask for quotes.' },
  { q: "Can Bangalore gifting companies deliver to employees' homes in other cities?", a: 'Most can. Share the address sheet in the vendor\'s format, agree on who handles failed deliveries, and ask for a tracking report per recipient.' },
  { q: 'Are corporate gifts subject to GST?', a: "Yes. The rate depends on what is in the box, so a mixed hamper can carry items at different rates. Ask for a GST invoice with your company's GSTIN, and check input credit rules with your accountant." },
]
