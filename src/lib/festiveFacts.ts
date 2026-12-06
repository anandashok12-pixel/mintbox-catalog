// Single source of truth for the business facts used on the festive guide
// pages. Every page reads from here so a date or policy change is made once
// and can never drift between pages (the Diwali guide and hub disagreed on
// the Diwali date, deadline and MOQ before this existed).
//
// Plain module (no 'use client') so both server and client components get the
// real values.

import { DIWALI_DATE_LABEL, DISPATCH_LABEL, MOQ, ORDER_BY } from '@/components/pages/diwaliHubData'

export const SITE_URL = 'https://themintbox.in'

// Diwali dates, dispatch and MOQ come from the Diwali hub's data module so the
// hub and these pages cannot disagree.
export const FACTS = {
  diwaliDate: DIWALI_DATE_LABEL,
  diwaliDateShort: 'Sun 8 Nov',
  orderBy: ORDER_BY.long,
  orderByShort: ORDER_BY.short,
  dispatch: `${DISPATCH_LABEL} after confirmation`,
  moq: MOQ,
  replyTime: '1 hour',
  quoteTime: '24 hours',
  city: 'Bengaluru',
  whatsapp: 'https://wa.me/919886537631',
} as const

// Category slugs that make up the "Diwali Gifting" group in the catalogue.
// Same list the /diwali-corporate-gifts hub uses.
export const DIWALI_CATEGORY_SLUGS = ['diwali-gift-boxes', 'diwali-2026-products']

export const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`
