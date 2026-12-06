import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { Resend } from 'resend'
import { isValidPhone } from '@/lib/phone'
import { buildRawEmail, gmailConfigured, sendRaw } from '@/lib/gmail'

// Vercel's default for hobby is 10s. Payload cold-start + two Resend sends can
// exceed that and the function returns a non-JSON 504, which the browser
// surfaces as "Network error" to the user. Give the route headroom.
export const maxDuration = 60
export const dynamic = 'force-dynamic'

// Lazy: Resend's constructor throws when the API key is missing. Initialising
// at module top-level breaks `next build`'s page-data collection on Vercel
// where env vars are not populated during that step.
let resendClient: Resend | null = null
function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY?.trim() || 're_placeholder')
  }
  return resendClient
}

interface LeadItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
}

interface TouchInput {
  source?: unknown
  medium?: unknown
  campaign?: unknown
  term?: unknown
  content?: unknown
  referrer?: unknown
  landingPage?: unknown
  at?: unknown
}

interface LeadRequest {
  name: string
  company?: string
  email: string
  phone?: string
  occasion?: string
  notes?: string
  /**
   * Customer-facing one-line summary of what was asked for, shown in the
   * confirmation email in place of `notes` (which may hold internal context
   * such as the landing page). Optional; older forms omit it.
   */
  summary?: string
  items?: LeadItem[]
  attribution?: {
    firstTouch?: TouchInput
    lastTouch?: TouchInput
    formPage?: unknown
  }
}

// Attribution comes from the browser, so treat it as untrusted: strings only,
// length-capped.
function str(value: unknown, max = 500): string | undefined {
  if (typeof value !== 'string') return undefined
  const v = value.trim()
  return v ? v.slice(0, max) : undefined
}

function sanitizeTouch(t: TouchInput | undefined) {
  if (!t || typeof t !== 'object') return undefined
  const at = str(t.at, 40)
  const atDate = at && !Number.isNaN(Date.parse(at)) ? new Date(at).toISOString() : undefined
  return {
    source: str(t.source, 100),
    medium: str(t.medium, 100),
    campaign: str(t.campaign, 200),
    term: str(t.term, 200),
    content: str(t.content, 200),
    referrer: str(t.referrer, 1000),
    landingPage: str(t.landingPage, 1000),
    at: atDate,
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function formatOccasion(occasion: string): string {
  const map: Record<string, string> = {
    welcome_kit: 'Employee Welcome Kit',
    diwali: 'Diwali Gifting',
    holi: 'Holi Gifting',
    corporate_event: 'Corporate Event',
    client_gifting: 'Client Gifting',
    festival: 'Festival Season',
    year_end: 'Year-End Gifting',
    other: 'Other',
  }
  return map[occasion] || occasion
}

interface SourceSummary {
  channel?: string
  entryPage?: string
  referrer?: string
  formPage?: string
}

// Email clients need absolute URLs and a PNG (Gmail/Outlook drop WebP).
const EMAIL_LOGO_URL = 'https://themintbox.in/email/mintbox-logo.png'
const DIWALI_CATALOGUE_URL = 'https://drive.google.com/file/d/16bB4U9aXXF4XdpbhoEN7HxkufD17k4UH/view?usp=drive_link'

// Gmail scores HTML-only mail from a `noreply@` sender as bulk and was filing
// lead emails in Spam. Every send carries a plain-text part and a real
// reply-to address.
const TEAM_FROM = 'MintBox Leads <leads@themintbox.in>'
// Team alerts go out through the Gmail API from this connected Workspace
// mailbox: Google-to-Google mail inside the domain lands in the inbox, where
// Resend's mail was being filed as Spam. Resend is the fallback.
const LEAD_ALERT_MAILBOX = process.env.LEAD_ALERT_MAILBOX?.trim().toLowerCase() || 'hello@themintbox.in'

type SendOutcome = { via: 'gmail' | 'resend'; error?: unknown }

async function sendTeamAlert(
  resend: Resend,
  opts: { to: string[]; replyTo?: string; subject: string; html: string; text: string },
): Promise<SendOutcome> {
  let gmailError: unknown
  if (gmailConfigured()) {
    try {
      const raw = buildRawEmail({ from: LEAD_ALERT_MAILBOX, fromName: 'MintBox Leads', ...opts })
      await sendRaw(LEAD_ALERT_MAILBOX, raw)
      return { via: 'gmail' }
    } catch (err) {
      gmailError = err
      console.error(`Gmail lead alert from ${LEAD_ALERT_MAILBOX} failed, falling back to Resend:`, err)
    }
  }
  const { error } = await resend.emails.send({ from: TEAM_FROM, ...opts })
  if (!error) return { via: 'resend' }
  return { via: 'resend', error: gmailError ? { resend: error, gmail: String(gmailError) } : error }
}
const CUSTOMER_FROM = 'MintBox <hello@themintbox.in>'
const CUSTOMER_REPLY_TO = 'hello@themintbox.in'

function htmlToText(html: string): string {
  return html
    .replace(/<(style|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => {
      const text = label.replace(/<[^>]+>/g, '').trim()
      return text && text !== href ? `${text} (${href})` : href
    })
    .replace(/<\/(td|th)>/gi, '  ')
    .replace(/<(br|\/p|\/tr|\/li|\/h[1-6]|\/div)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function emailLogo(width: number): string {
  return `<a href="https://themintbox.in" style="text-decoration:none;"><img src="${EMAIL_LOGO_URL}" width="${width}" height="${Math.round((width * 156) / 440)}" alt="MintBox" style="display:block;margin:0 auto;border:0;outline:none;"></a>`
}

function teamEmailHtml(lead: LeadRequest, refCode: string, estimatedTotal: number, src: SourceSummary): string {
  const leadItems = lead.items ?? []
  const itemRows = leadItems
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e8e0d0;">${escapeHtml(item.productName)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e8e0d0;text-align:center;">${item.quantity}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e8e0d0;text-align:right;">₹${item.unitPrice.toLocaleString('en-IN')}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e8e0d0;text-align:right;">₹${(item.quantity * item.unitPrice).toLocaleString('en-IN')}</td>
      </tr>`,
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F8F4ED;font-family:'DM Sans',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8F4ED;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(13,61,43,0.1);">
        <tr>
          <td style="background:#ffffff;padding:24px 32px 18px;text-align:center;border-bottom:3px solid #C9A84C;">
            ${emailLogo(150)}
            <p style="margin:10px 0 0;color:#0D3D2B;font-size:13px;font-weight:600;">New Quote Request - ${refCode}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h2 style="color:#0D3D2B;font-size:18px;margin:0 0 20px;">Contact Details</h2>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="padding:6px 0;color:#666;width:120px;">Name</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(lead.name)}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Company</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(lead.company || 'Not provided')}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Email</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(lead.email)}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Phone</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(lead.phone || ' - ')}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Occasion</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${lead.occasion ? formatOccasion(lead.occasion) : ' - '}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Source</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(src.channel || 'unknown')}</td></tr>
              <tr><td style="padding:6px 0;color:#666;">Entry page</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;word-break:break-all;">${escapeHtml(src.entryPage || ' - ')}</td></tr>
              ${src.referrer ? `<tr><td style="padding:6px 0;color:#666;">Referrer</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;word-break:break-all;">${escapeHtml(src.referrer)}</td></tr>` : ''}
              <tr><td style="padding:6px 0;color:#666;">Form page</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;word-break:break-all;">${escapeHtml(src.formPage || ' - ')}</td></tr>
            </table>
            ${lead.notes ? `<div style="margin-top:16px;padding:12px 16px;background:#f5f2ec;border-left:3px solid #C9A84C;border-radius:4px;"><p style="margin:0;color:#555;font-size:14px;">${escapeHtml(lead.notes).replace(/\n/g, '<br>')}</p></div>` : ''}
            <h2 style="color:#0D3D2B;font-size:18px;margin:28px 0 16px;">Requested Items</h2>
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e0d0;border-radius:8px;overflow:hidden;">
              <tr style="background:#0D3D2B;">
                <th style="padding:10px 12px;color:#C9A84C;text-align:left;font-size:12px;font-weight:600;letter-spacing:1px;">PRODUCT</th>
                <th style="padding:10px 12px;color:#C9A84C;text-align:center;font-size:12px;font-weight:600;letter-spacing:1px;">QTY</th>
                <th style="padding:10px 12px;color:#C9A84C;text-align:right;font-size:12px;font-weight:600;letter-spacing:1px;">UNIT</th>
                <th style="padding:10px 12px;color:#C9A84C;text-align:right;font-size:12px;font-weight:600;letter-spacing:1px;">SUBTOTAL</th>
              </tr>
              ${itemRows}
              <tr style="background:#f5f2ec;">
                <td colspan="3" style="padding:12px;text-align:right;font-weight:700;color:#0D3D2B;">Estimated Total</td>
                <td style="padding:12px;text-align:right;font-weight:700;color:#0D3D2B;font-size:16px;">₹${estimatedTotal.toLocaleString('en-IN')}</td>
              </tr>
            </table>
            <p style="margin:24px 0 0;font-size:12px;color:#999;">This is an automated notification from the MintBox catalog. Reply to ${escapeHtml(lead.email)} to respond.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function customerEmailHtml(lead: LeadRequest, refCode: string, estimatedTotal: number): string {
  const leadItems = lead.items ?? []
  const company = lead.company?.trim()
  const firstName = lead.name.trim().replace(/^./, (c) => c.toUpperCase())
  const itemList = leadItems
    .map(
      (item) =>
        `<li style="padding:6px 0;border-bottom:1px solid #e8e0d0;display:flex;justify-content:space-between;">${escapeHtml(item.productName)} × ${item.quantity} - <strong>₹${(item.quantity * item.unitPrice).toLocaleString('en-IN')}</strong></li>`,
    )
    .join('')
  // Show the customer what they asked for. Forms that pass `summary` keep
  // internal context out of `notes`; older forms put the buyer's own words
  // in `notes`, which are fine to echo back.
  const asked = lead.summary?.trim() || lead.notes?.trim()
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#666;width:140px;">${label}</td><td style="padding:6px 0;color:#1a1a1a;font-weight:500;">${escapeHtml(value)}</td></tr>`

  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F8F4ED;font-family:'DM Sans',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8F4ED;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(13,61,43,0.1);">
        <tr>
          <td style="background:#ffffff;padding:32px 32px 22px;text-align:center;border-bottom:3px solid #C9A84C;">
            ${emailLogo(220)}
            <p style="margin:12px 0 0;color:#5b7a6c;font-size:13px;letter-spacing:2px;text-transform:uppercase;">Premium Corporate Gifting</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 32px;">
            <h2 style="color:#0D3D2B;font-size:22px;margin:0 0 8px;">Thank you, ${escapeHtml(firstName)}!</h2>
            <p style="color:#555;line-height:1.6;margin:0 0 24px;">We've received your request${company ? ` from <strong>${escapeHtml(company)}</strong>` : ''}. We reply within 1 hour on business days${leadItems.length ? ', then send final pricing and customisation options for your pack' : ''}.</p>
            <div style="background:#f5f2ec;border-radius:8px;padding:16px 20px;margin-bottom:28px;text-align:center;">
              <p style="margin:0;color:#666;font-size:13px;letter-spacing:1px;">YOUR REFERENCE CODE</p>
              <p style="margin:8px 0 0;color:#0D3D2B;font-size:24px;font-weight:700;letter-spacing:3px;">${refCode}</p>
            </div>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;background:#0D3D2B;border-radius:8px;">
              <tr><td style="padding:22px 24px;text-align:center;">
                <p style="margin:0;color:#C9A84C;font-size:12px;font-weight:700;letter-spacing:2px;">DIWALI 2026 CATALOGUE</p>
                <p style="margin:8px 0 16px;color:#e4ede8;font-size:14px;line-height:1.5;">While we prepare your quote, browse our hampers, gift boxes and executive sets.</p>
                <a href="${DIWALI_CATALOGUE_URL}" style="display:inline-block;padding:12px 24px;background:#C9A84C;color:#0D3D2B;font-size:14px;font-weight:700;text-decoration:none;border-radius:6px;">Explore &amp; download the catalogue</a>
              </td></tr>
            </table>
            <h3 style="color:#0D3D2B;font-size:16px;margin:0 0 12px;">Details you shared</h3>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
              ${row('Name', lead.name)}
              ${company ? row('Company', company) : ''}
              ${row('Email', lead.email)}
              ${lead.phone ? row('Phone', lead.phone) : ''}
              ${lead.occasion ? row('Occasion', formatOccasion(lead.occasion)) : ''}
            </table>
            ${asked ? `<h3 style="color:#0D3D2B;font-size:16px;margin:0 0 12px;">Your request</h3><div style="margin:0 0 20px;padding:12px 16px;background:#f5f2ec;border-left:3px solid #C9A84C;border-radius:4px;"><p style="margin:0;color:#555;font-size:14px;line-height:1.6;">${escapeHtml(asked).replace(/\n/g, '<br>')}</p></div>` : ''}
            ${
              leadItems.length
                ? `<h3 style="color:#0D3D2B;font-size:16px;margin:0 0 12px;">Your pack summary</h3>
            <ul style="list-style:none;padding:0;margin:0 0 16px;">
              ${itemList}
            </ul>
            ${estimatedTotal > 0 ? `<p style="text-align:right;margin:0;font-weight:700;color:#0D3D2B;font-size:16px;">Estimated total: ₹${estimatedTotal.toLocaleString('en-IN')}</p>` : ''}
            <p style="margin:24px 0 0;color:#888;font-size:12px;">* Final pricing may vary based on quantity, customisation, and delivery. We'll send you a detailed quote soon.</p>`
                : ''
            }
          </td>
        </tr>
        <tr>
          <td style="background:#0D3D2B;padding:20px 32px;text-align:center;">
            <p style="margin:0;color:#a8c4b8;font-size:13px;">Questions? Email us at <a href="mailto:hello@themintbox.in" style="color:#C9A84C;">hello@themintbox.in</a></p>
            <p style="margin:8px 0 0;color:#6a9d8a;font-size:12px;">© ${new Date().getFullYear()} MintBox - <a href="https://themintbox.in" style="color:#C9A84C;text-decoration:none;">themintbox.in</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

export async function POST(req: NextRequest) {
  try {
    const body: LeadRequest = await req.json()

    const { name } = body
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const givenEmail = typeof body.email === 'string' ? body.email.trim() : ''
    // Email is optional for phone-first forms (the Diwali catalogue pop-up);
    // name and phone are always required.
    if (!name || !phone) {
      return NextResponse.json({ error: 'Missing required fields: name, phone' }, { status: 400 })
    }
    if (!isValidPhone(phone)) {
      return NextResponse.json({ error: 'Please enter a valid phone number' }, { status: 400 })
    }
    body.phone = phone

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (givenEmail && !emailRegex.test(givenEmail)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
    }
    // leads.email is NOT NULL in the database. Rather than migrate production
    // for this, phone-only leads get a placeholder on the reserved .invalid TLD
    // (it can never deliver), and no confirmation email is sent to them.
    const hasEmail = Boolean(givenEmail)
    const email = hasEmail ? givenEmail : `phone-${phone.replace(/\D/g, '')}@no-email.invalid`
    body.email = hasEmail ? givenEmail : 'Not provided (phone only)'

    // Product ids arrive as strings from some forms; the relationship needs
    // the numeric id. Anything that is not a numeric id is dropped from the
    // relationship (the product name is still kept) so a bad id can never
    // reject the whole lead.
    const items = (Array.isArray(body.items) ? body.items : []).map((item) => ({
      productId: /^\d+$/.test(String(item.productId ?? '')) ? String(item.productId) : '',
      productName: String(item.productName ?? '').slice(0, 300),
      quantity: Math.max(0, Number(item.quantity) || 0),
      unitPrice: Math.max(0, Number(item.unitPrice) || 0),
    }))
    // The email templates read body.items; give them the cleaned values.
    body.items = items
    const estimatedTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const company = body.company?.trim() || 'Not provided'

    // The leads collection's `occasion` is a select with a fixed enum. Forms
    // around the site send human-readable labels (e.g. "Conference & event
    // swag") that aren't valid enum values and would fail payload.create with
    // a 500. Pass valid values through; otherwise preserve the label in notes
    // and store the field as 'other'.
    const VALID_OCCASIONS = [
      'welcome_kit', 'diwali', 'holi', 'corporate_event',
      'client_gifting', 'festival', 'year_end', 'other',
    ]
    const rawOccasion = body.occasion?.trim()
    let occasion: string | undefined = rawOccasion || undefined
    let notes = body.notes
    if (rawOccasion && !VALID_OCCASIONS.includes(rawOccasion)) {
      notes = [`Occasion: ${rawOccasion}`, notes].filter(Boolean).join('\n')
      occasion = 'other'
    }
    // Keep the notification emails in sync with the sanitized values.
    body.occasion = occasion
    body.notes = notes

    const first = sanitizeTouch(body.attribution?.firstTouch)
    const last = sanitizeTouch(body.attribution?.lastTouch) ?? first
    const formPage = str(body.attribution?.formPage, 1000)
    const channel = first?.source ? [first.source, first.medium].filter(Boolean).join(' / ') : undefined

    const payload = await getPayload({ config: configPromise })

    const lead = await payload.create({
      collection: 'leads',
      data: {
        name,
        company,
        email,
        phone,
        occasion: occasion as any,
        notes,
        items: items.map((item) => ({
          product: item.productId ? Number(item.productId) : undefined,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        estimatedTotal,
        channel,
        source: first?.source,
        medium: first?.medium,
        campaign: first?.campaign,
        entryPage: first?.landingPage,
        referrer: first?.referrer,
        utmTerm: first?.term,
        utmContent: first?.content,
        firstVisitAt: first?.at,
        lastSource: last?.source,
        lastMedium: last?.medium,
        lastCampaign: last?.campaign,
        lastEntryPage: last?.landingPage,
        lastReferrer: last?.referrer,
        formPage,
        status: 'new',
      },
    })

    const refCode = lead.referenceCode || 'MB-XXXXX'

    const notifyEmails = process.env.NOTIFY_EMAIL
      ? process.env.NOTIFY_EMAIL.split(',').map((e) => e.trim()).filter(Boolean)
      : ['anand@themintbox.in', 'hello@themintbox.in', 'ashok@themintbox.in']

    const resend = getResend()
    const teamHtml = teamEmailHtml(body, refCode, estimatedTotal, {
      channel,
      entryPage: first?.landingPage,
      referrer: first?.referrer,
      formPage,
    })
    const customerHtml = hasEmail ? customerEmailHtml(body, refCode, estimatedTotal) : ''
    const [teamMailResult, customerMailResult] = await Promise.allSettled([
      sendTeamAlert(resend, {
        to: notifyEmails,
        // Hitting reply in the team inbox goes straight to the lead.
        ...(hasEmail ? { replyTo: email } : {}),
        subject: `New Quote Request ${refCode} - ${company}`,
        html: teamHtml,
        text: htmlToText(teamHtml),
      }),
      hasEmail
        ? resend.emails.send({
            from: CUSTOMER_FROM,
            to: email,
            replyTo: CUSTOMER_REPLY_TO,
            subject: `Your MintBox request is confirmed - ${refCode}`,
            html: customerHtml,
            text: htmlToText(customerHtml),
          })
        : Promise.reject(new Error('No email given; confirmation skipped')),
    ])

    // Resend resolves with { error } on API failures (quota, invalid sender,
    // rate limit) instead of throwing, so a fulfilled promise is not a sent email.
    const teamEmailSent = teamMailResult.status === 'fulfilled' && !teamMailResult.value.error
    if (teamEmailSent) console.log(`Team lead alert for ${refCode} sent via ${teamMailResult.value.via}`)
    const confirmationEmailSent = customerMailResult.status === 'fulfilled' && !customerMailResult.value.error

    if (!teamEmailSent) {
      console.error(
        `Team lead email send failed for ${refCode}:`,
        teamMailResult.status === 'fulfilled' ? teamMailResult.value.error : teamMailResult.reason,
      )
    }
    if (!confirmationEmailSent && hasEmail) {
      console.error(
        `Customer confirmation email send failed for ${refCode}:`,
        customerMailResult.status === 'fulfilled' ? customerMailResult.value.error : customerMailResult.reason,
      )
    }

    return NextResponse.json({
      success: true,
      referenceCode: refCode,
      estimatedTotal,
      teamEmailSent,
      confirmationEmailSent,
    })
  } catch (error) {
    console.error('Lead submission error:', error)
    return NextResponse.json({ error: 'Failed to process request. Please try again.' }, { status: 500 })
  }
}
